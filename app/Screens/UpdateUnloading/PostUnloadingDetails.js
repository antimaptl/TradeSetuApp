import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, Modal, ActivityIndicator, Platform, Alert, Dimensions, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomButton from '../../components/CustomButton';
import Icon from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ImagePicker from 'react-native-image-crop-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import {
    searchLoadingRecordsRequest,
    addPostUnloadingDetailRequest,
    resetUnloadingState,
    clearSuccessAndError,
    setSelectedLoadingRecord,
    fetchAllUnloadingsRequest,
    fetchPostUnloadingDetailRequest,
    submitLiabilityChoiceRequest,
    submitFinalReportRequest,
    submitClaimHeadResponseRequest,
    createContractUnloadingRequest
} from '../../store/slices/LoadingAndUnloading/Unloading/unloadingSlice';
import { fetchContractLoadingsRequest } from '../../store/slices/LoadingAndUnloading/loadingSlice';
import CustomAlert from '../../components/Modal/CustomAlert';
import { CONTRACT_ENDPOINTS } from '../../constants/apiEndpoints';
import axiosInstance from '../../services/api/axiosInstance';

const { width } = Dimensions.get('window');

// --- Helper Functions ---
const fmtDate = d => {
    if (!d) return '—';
    try {
        return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
        return d;
    }
};

const fmtDateTime = d => {
    if (!d) return '—';
    try {
        return new Date(d).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch {
        return d;
    }
};

const fmtAmount = v => {
    if (v === null || v === undefined || v === '') return '—';
    return `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const POST_STATE = {
    pending: { label: 'Pending', color: '#f1b44c', bg: '#fff8ec', icon: 'clock' },
    accepted: { label: 'Accepted', color: '#34c38f', bg: '#eafbf4', icon: 'check-circle' },
    partial: { label: 'Partially Settled', color: '#50a5f1', bg: '#eef6ff', icon: 'activity' },
    dispute: { label: 'Dispute', color: '#f46a6a', bg: '#fef0f0', icon: 'alert-circle' },
};

const STAGE_META = {
    stage_a: {
        title: 'Stage A',
        subtitle: 'Buyer Initiate',
        color: '#556ee6',
        bg: '#eef0fb',
    },
    stage_b: {
        title: 'Stage B',
        subtitle: 'Buyer final report and seller decisions',
        color: '#34c38f',
        bg: '#eafbf4',
    },
};

const PostUnloadingDetails = ({ navigation, route }) => {
    const { contract } = route.params || {};
    const dispatch = useDispatch();

    // Redux selectors
    const {
        submitLoading,
        success,
        error,
        message,
        searchLoading,
        searchResults,
        selectedLoadingRecord,
        currentUnloading,
        allUnloadings = [],
        postDetail,
        loadingPostDetail,
        submittingLiabilityChoice,
        submittingFinalReport,
        submittingClaimHeadResponse,
    } = useSelector((state) => state.unloading);

    const { contractLoadings = [], isFetchingLoadings } = useSelector((state) => state.loadingAndUnloading);

    // --- Search & Selection ---
    const [truckNumber, setTruckNumber] = useState(contract?.contractLoading?.truck_no || '');
    const [showSuggestions, setShowSuggestions] = useState(true);
    const [expandedContracts, setExpandedContracts] = useState({});

    // --- User Roles state ---
    const [myRole, setMyRole] = useState('buyer'); // 'buyer' or 'seller'
    const [roleLoading, setRoleLoading] = useState(false);

    // --- Document Viewer state ---
    const [docViewLoading, setDocViewLoading] = useState({});

    // --- Global UI Response Modal ---
    const [modalVisible, setModalVisible] = useState(false);
    const [modalSuccess, setModalSuccess] = useState(false);
    const [modalMessage, setModalMessage] = useState('');

    // --- Stage A Form state ---
    const [completionDate, setCompletionDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [stageARemarks, setStageARemarks] = useState('');
    const [commodityEntries, setCommodityEntries] = useState([]);

    // --- Stage B Form state ---
    const [weightFile, setWeightFile] = useState(null);
    const [qualityFile, setQualityFile] = useState(null);
    const [deductionFile, setDeductionFile] = useState(null);
    const [claimHeadsDraft, setClaimHeadsDraft] = useState([]);
    const [customHeadCounter, setCustomHeadCounter] = useState(1);

    // --- Claim Head Seller Decision state ---
    const [decisionModalVisible, setDecisionModalVisible] = useState(false);
    const [activeClaimHead, setActiveClaimHead] = useState(null);
    const [decisionForm, setDecisionForm] = useState({
        status: 'accepted',
        acceptedAmount: '',
        rejectionReason: '',
    });

    // Fetch initial list of loadings on mount
    useEffect(() => {
        dispatch(fetchContractLoadingsRequest());
        dispatch(fetchAllUnloadingsRequest());
        return () => {
            dispatch(resetUnloadingState());
        };
    }, [dispatch]);

    // Prefill Stage A when contract parameter is passed from navigation
    useEffect(() => {
        if (contract) {
            prefillStageAEntries(contract);
            fetchRoleForContract(contract.contract_id);
            if (contract.truck_no) {
                setTruckNumber(contract.truck_no);
                setShowSuggestions(false);
            }
        }
    }, [contract]);

    // Handle incoming Redux successes or errors
    useEffect(() => {
        if (success) {
            setModalSuccess(true);
            setModalMessage(message || "Operation Completed Successfully");
            setModalVisible(true);
        }
        if (error) {
            setModalSuccess(false);
            const errStr = typeof error === 'string' ? error : (error.message || error.error || JSON.stringify(error));
            setModalMessage(errStr);
            setModalVisible(true);
        }
    }, [success, error, message]);

    const handleCloseModal = () => {
        setModalVisible(false);
        dispatch(clearSuccessAndError());

        // Refetch details to get latest backend state
        if (unloadingId) {
            dispatch(fetchPostUnloadingDetailRequest(unloadingId));
        }
    };

    // Calculate dynamic contract/unloading record ID
    const unloadingId = useMemo(() => {
        const record = contract || selectedLoadingRecord;
        const idFromRecord = record ? (record.contract_unloading_id || record.contractUnloading?.id || record.contractUnloadingId) : null;
        const idFromCurrent = currentUnloading?.id || currentUnloading?.contractUnloading?.id;
        const idFromDetail = postDetail?.contract_unloading_id || postDetail?.contractUnloadingId || postDetail?.id;
        return idFromRecord || idFromCurrent || idFromDetail || null;
    }, [contract, selectedLoadingRecord, currentUnloading, postDetail]);

    // Fetch user roles for the selected contract
    const fetchRoleForContract = async (contractId) => {
        if (!contractId) return;
        setRoleLoading(true);
        try {
            const url = CONTRACT_ENDPOINTS.GET_MY_ROLE(contractId);
            const response = await axiosInstance.get(url);
            const roles = (response.data?.my_roles || []).map(r => r.toLowerCase());
            if (roles.some(r => r.includes('seller'))) {
                setMyRole('seller');
            } else {
                setMyRole('buyer');
            }
        } catch (err) {
            console.error("Failed to load user contract roles:", err);
            setMyRole('buyer');
        } finally {
            setRoleLoading(false);
        }
    };

    // Prefill Stage A commodity entries on record selection
    const prefillStageAEntries = (record) => {
        const commodities = record?.loadingCommodityDetails || [];
        setCommodityEntries(commodities.map(() => ({
            selected: true,
            received_qty: ''
        })));
        setStageARemarks('');
        setCompletionDate(new Date());
    };

    // Fetch post-unloading details from API if record has an unloading ID
    useEffect(() => {
        if (unloadingId) {
            dispatch(fetchPostUnloadingDetailRequest(unloadingId));
            const record = contract || selectedLoadingRecord;
            if (record?.contract_id) {
                fetchRoleForContract(record.contract_id);
            }
        }
    }, [unloadingId]);

    // Populate draft claim heads for Stage B if seller is liable
    useEffect(() => {
        if (postDetail && postDetail.lifecycle_stage === 'stage_a') {
            if (postDetail.seller_liability_choice === 'seller_payable') {
                const shortfallAmt = Number(postDetail.total_shortfall_amount || 0).toFixed(2);
                setClaimHeadsDraft([
                    {
                        localId: `shortfall-${Date.now()}`,
                        claim_head_code: 'SHORTFALL',
                        claim_head_name: 'Shortfall in Quantity',
                        claim_amount: shortfallAmt,
                        basis_for_claim: 'Auto shortfall head',
                        supportingFile: null,
                    }
                ]);
            } else {
                setClaimHeadsDraft([]);
            }
        }
    }, [postDetail]);

    // stats hook
    const stats = useMemo(() => {
        const totalLoadings = contractLoadings.length;
        const uniqueTrucks = new Set(contractLoadings.map(l => (l.truck_no || '').trim().toLowerCase()).filter(Boolean)).size;

        let totalQty = 0;
        contractLoadings.forEach(l => {
            const qty = parseFloat(l.loaded_quantity || l.quantity || 0);
            if (!isNaN(qty)) {
                totalQty += qty;
            }
        });

        const todayStr = new Date().toISOString().split('T')[0];
        const todayLoadings = contractLoadings.filter(l => {
            const lDate = l.date_of_loading || l.created_at || l.createdAt;
            return lDate && lDate.startsWith(todayStr);
        }).length;

        return {
            totalLoadings,
            uniqueTrucks,
            totalQty: totalQty.toFixed(2),
            todayLoadings
        };
    }, [contractLoadings]);

    // Truck Suggestions List Filter
    const displayedSuggestions = useMemo(() => {
        const query = truckNumber.trim().toLowerCase();
        if (!query) return contractLoadings;
        return contractLoadings.filter(rec =>
            (rec.truck_no || '').toLowerCase().includes(query) ||
            (rec.contract_number || rec.contract_no || '').toLowerCase().includes(query)
        );
    }, [contractLoadings, truckNumber]);

    // Grouping suggestions by Contract No.
    const groupedSuggestions = useMemo(() => {
        const groups = {};
        displayedSuggestions.forEach(record => {
            const contractNo = record.contract_number || record.contract_no || 'N/A';
            if (!groups[contractNo]) {
                groups[contractNo] = {
                    contract_number: contractNo,
                    trips: [],
                    totalQuantity: 0,
                    trucks: new Set()
                };
            }
            groups[contractNo].trips.push(record);
            const qty = parseFloat(record.loaded_quantity || 0);
            if (!isNaN(qty)) groups[contractNo].totalQuantity += qty;
            if (record.truck_no) groups[contractNo].trucks.add(record.truck_no);
        });

        return Object.values(groups).map(g => ({
            ...g,
            totalQuantity: g.totalQuantity.toFixed(2),
            trucks: Array.from(g.trucks)
        }));
    }, [displayedSuggestions]);

    const handleSearch = () => {
        if (!truckNumber.trim()) return;
        dispatch(searchLoadingRecordsRequest({ truck_no: truckNumber }));
        setShowSuggestions(true);
    };

    const handleSelectRecord = async (record) => {
        dispatch(setSelectedLoadingRecord(record));
        setTruckNumber(record.truck_no);
        setShowSuggestions(false);
        prefillStageAEntries(record);
        await fetchRoleForContract(record.contract_id);
    };

    // Document Viewing helper
    const handleDocumentView = async (path) => {
        if (!path) return;
        const key = `view:${path}`;
        try {
            setDocViewLoading(prev => ({ ...prev, [key]: true }));
            let finalUrl = path;

            if (!/^https?:\/\//i.test(path)) {
                const response = await axiosInstance.get(`/upload/download-url?key=${encodeURIComponent(path)}&sensitive=true`);
                finalUrl = response.data?.downloadUrl || response.data?.download_url || response.data?.url || path;
            }

            await Linking.openURL(finalUrl);
        } catch (err) {
            console.error("Failed to open document:", err);
            Alert.alert("Error", "Could not view document.");
        } finally {
            setDocViewLoading(prev => ({ ...prev, [key]: false }));
        }
    };

    // Quality Report / Weight Ticket local picker helper
    const handlePickFile = async (setter) => {
        try {
            const result = await ImagePicker.openPicker({
                mediaType: 'photo',
                compressImageQuality: 0.8,
                includeBase64: true
            });
            if (result) {
                const uri = Platform.OS === 'android' && !result.path.startsWith('file://')
                    ? `file://${result.path}`
                    : result.path;
                setter({
                    uri,
                    type: result.mime,
                    name: result.filename || `image_${Date.now()}.jpg`,
                    size: result.size,
                    base64: result.data
                });
            }
        } catch (err) {
            console.log("File pick cancelled or failed:", err);
        }
    };

    // --- Dynamic Stage A Estimations ---
    const selectedCommodities = useMemo(() => {
        const record = contract || selectedLoadingRecord;
        return record?.loadingCommodityDetails || [];
    }, [contract, selectedLoadingRecord]);

    const stageASummary = useMemo(() => {
        const totals = selectedCommodities.reduce((acc, comm, index) => {
            const entry = commodityEntries[index];
            if (!entry?.selected || entry.received_qty === '') return acc;

            const loaded = parseFloat(comm.loaded_quantity || 0);
            const received = parseFloat(entry.received_qty || 0);
            const shortfall = Math.max(0, loaded - received);
            const shortfallAmt = shortfall * parseFloat(comm.price || 0);

            acc.qtyAtDestination += received;
            acc.shortfallQty += shortfall;
            acc.shortfallAmt += shortfallAmt;
            return acc;
        }, { qtyAtDestination: 0, shortfallQty: 0, shortfallAmt: 0 });

        return {
            qtyAtDestination: Number(totals.qtyAtDestination.toFixed(2)),
            shortfallQty: Number(totals.shortfallQty.toFixed(2)),
            shortfallAmt: Number(totals.shortfallAmt.toFixed(2)),
            unit: selectedCommodities[0]?.loaded_quantity_unit || 'Quintals'
        };
    }, [commodityEntries, selectedCommodities]);

    // --- Form Submissions ---

    // Submit Stage A Details
    const handleStageASubmit = () => {
        const record = contract || selectedLoadingRecord;
        if (!record) return;

        const selectedRows = commodityEntries.filter(e => e.selected);
        if (selectedRows.length === 0) {
            Alert.alert("Required", "Select at least one commodity.");
            return;
        }

        const blankReceived = selectedRows.some(e => e.received_qty === '');
        if (blankReceived) {
            Alert.alert("Required", "Enter received quantity for each selected commodity.");
            return;
        }

        const unit = selectedCommodities[0]?.loaded_quantity_unit || stageASummary.unit;
        const commoditiesPayload = selectedCommodities.map((comm, index) => {
            const entry = commodityEntries[index];
            if (!entry?.selected || entry.received_qty === '') return null;

            const loaded = parseFloat(comm.loaded_quantity || 0);
            const received = parseFloat(entry.received_qty || 0);
            const shortfall = Math.max(0, loaded - received);

            return {
                commodity_category_id: comm.commodity_category_id,
                commodity_subcategory_id: comm.commodity_subcategory_id,
                commodity_variety_id: comm.commodity_variety_id,
                contract_commodity_detail_id: comm.contract_commodity_detail_id,
                quantity_at_destination: Number(received.toFixed(2)),
                quantity_unit: comm.loaded_quantity_unit || unit,
                shortfall_in_quantity: Number(shortfall.toFixed(2)),
                shortfall_quantity_unit: comm.loaded_quantity_unit || unit,
            };
        }).filter(Boolean);

        const postData = {
            date_of_completion_of_unloading: format(completionDate, "yyyy-MM-dd'T'HH:mm:ss"),
            quantity_at_destination: stageASummary.qtyAtDestination,
            quantity_unit: unit,
            shortfall_in_quantity: stageASummary.shortfallQty,
            shortfall_quantity_unit: unit,
            total_shortfall_amount: stageASummary.shortfallAmt,
            remarks: stageARemarks.trim(),
            commodities: commoditiesPayload
        };

        if (unloadingId) {
            dispatch(addPostUnloadingDetailRequest({ id: unloadingId, data: postData }));
        } else {
            // Web pattern: only create the unloading record here.
            // The saga extracts the real unloadingId from the API response
            // (works for both new AND already-existing records via isExisting:true)
            // and then chains the post-unloading submission internally.
            dispatch(createContractUnloadingRequest({
                contract_loading_id: record.id,
                contract_number: record.contract_number || record.contract_no,
                contract_id: record.contract_id,
                invoice_id: record.invoice_id,
                expected_arrival_date: new Date().toISOString(),
                actual_arrival_date: new Date().toISOString(),
                destination_location: "Warehouse",
                unloading_status: "pending",
                postData  // Passed through so the saga can chain it with the correct ID
            }));
        }
    };

    // Submit Liability Choice (Seller)
    const handleLiabilityChoice = (choice) => {
        if (!unloadingId) return;
        const choiceLabel = choice === 'seller_payable' ? "Seller is Liable" : "Transporter is Liable";

        Alert.alert(
            "Confirm Liability",
            `Choose shortfall liability: "${choiceLabel}"?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Confirm",
                    onPress: () => {
                        dispatch(submitLiabilityChoiceRequest({
                            id: unloadingId,
                            choiceData: { liability_choice: choice }
                        }));
                    }
                }
            ]
        );
    };

    // Add claim heads (Stage B)
    const addQualityHead = () => {
        if (claimHeadsDraft.some(h => h.claim_head_code === 'QUALITY')) return;
        setClaimHeadsDraft([...claimHeadsDraft, {
            localId: `quality-${Date.now()}`,
            claim_head_code: 'QUALITY',
            claim_head_name: 'Quality Deduction',
            claim_amount: '',
            basis_for_claim: '',
            supportingFile: null
        }]);
    };

    const addCustomHead = () => {
        setClaimHeadsDraft([...claimHeadsDraft, {
            localId: `custom-${Date.now()}`,
            claim_head_code: `CUSTOM_${String(customHeadCounter).padStart(3, '0')}`,
            claim_head_name: '',
            claim_amount: '',
            basis_for_claim: '',
            supportingFile: null
        }]);
        setCustomHeadCounter(prev => prev + 1);
    };

    const removeClaimHead = (localId) => {
        setClaimHeadsDraft(claimHeadsDraft.filter(h => h.localId !== localId));
    };

    const updateClaimHeadDraft = (localId, field, value) => {
        setClaimHeadsDraft(claimHeadsDraft.map(h => {
            if (h.localId !== localId) return h;
            return { ...h, [field]: value };
        }));
    };

    // Submit Final Report (Stage B)
    const handleFinalReportSubmit = () => {
        if (!unloadingId) return;

        if (!weightFile || !qualityFile || !deductionFile) {
            Alert.alert("Required Files", "Please upload weight ticket, quality report, and deduction sheet.");
            return;
        }

        const isShortfallMandatory = postDetail?.seller_liability_choice === 'seller_payable';
        const hasShortfall = claimHeadsDraft.some(h => h.claim_head_code === 'SHORTFALL');

        if (isShortfallMandatory && !hasShortfall) {
            Alert.alert("Required Claim Head", "SHORTFALL claim head is mandatory when seller is liable.");
            return;
        }

        const incomplete = claimHeadsDraft.some(h =>
            !h.claim_head_code ||
            !h.claim_head_name.trim() ||
            !h.claim_amount ||
            parseFloat(h.claim_amount) < 0
        );

        if (incomplete) {
            Alert.alert("Incomplete Forms", "Verify code, name, and positive amount for all claim heads.");
            return;
        }

        const payload = {
            id: unloadingId,
            contractId: selectedLoadingRecord?.contract_id || contract?.contract_id,
            data: {
                weightFile,
                qualityFile,
                deductionFile,
                claimHeads: claimHeadsDraft
            }
        };

        dispatch(submitFinalReportRequest(payload));
    };

    // Submit Claim Head Decision (Seller)
    const triggerDecisionModal = (head) => {
        setActiveClaimHead(head);
        setDecisionForm({
            status: 'accepted',
            acceptedAmount: String(head.claim_amount || ''),
            rejectionReason: ''
        });
        setDecisionModalVisible(true);
    };

    const handleClaimHeadDecisionSubmit = () => {
        if (!unloadingId || !activeClaimHead) return;

        const payloadData = {
            status: decisionForm.status,
            accepted_amount: parseFloat(decisionForm.acceptedAmount) || 0,
            rejection_reason: decisionForm.rejectionReason.trim()
        };

        dispatch(submitClaimHeadResponseRequest({
            id: unloadingId,
            headId: activeClaimHead.id,
            responseData: payloadData
        }));

        setDecisionModalVisible(false);
        setActiveClaimHead(null);
    };

    const onCompletionDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setCompletionDate(selectedDate);
        }
    };

    // --- Sub-Renders ---

    // Stats Widget
    const renderStats = () => (
        <View style={styles.statsRow}>
            <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: '#EEF2FF' }]}>
                    <Icon name="list" size={15} color={COLORS.primary} />
                </View>
                <Text style={styles.statLabel}>TOTAL LOADINGS</Text>
                <Text style={styles.statValue}>{stats.totalLoadings}</Text>
            </View>
            <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: '#E6F7ED' }]}>
                    <Icon name="calendar" size={15} color={COLORS.success} />
                </View>
                <Text style={styles.statLabel}>TODAY</Text>
                <Text style={styles.statValue}>{stats.todayLoadings}</Text>
            </View>
            <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: '#FFF7E6' }]}>
                    <Icon name="navigation" size={15} color={'#FFB020'} />
                </View>
                <Text style={styles.statLabel}>UNIQUE TRUCKS</Text>
                <Text style={styles.statValue}>{stats.uniqueTrucks}</Text>
            </View>
            <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: '#FFF0F0' }]}>
                    <Icon name="box" size={15} color={COLORS.danger} />
                </View>
                <Text style={styles.statLabel}>TOTAL QTY</Text>
                <Text style={styles.statValue}>{stats.totalQty} MT</Text>
            </View>
        </View>
    );

    // Stepper component
    const renderStepper = () => {
        let currentStep = 1;
        if (postDetail) {
            if (postDetail.lifecycle_stage === 'stage_a') {
                if (!postDetail.seller_liability_choice) {
                    currentStep = 2; // Step 2: Liability selection
                } else {
                    currentStep = 3; // Step 3: Stage B Reports
                }
            } else if (postDetail.lifecycle_stage === 'stage_b') {
                currentStep = 4; // Step 4: Settlement response
            }
        }

        const steps = [
            { id: 1, title: 'Stage A', desc: 'Buyer Initiate' },
            { id: 2, title: 'Liability', desc: 'Seller Choice' },
            { id: 3, title: 'Stage B', desc: 'Final Reports' },
            { id: 4, title: 'Settlement', desc: 'Settle Claims' }
        ];

        return (
            <View style={styles.stepperContainer}>
                {steps.map((s, idx) => {
                    const isActive = currentStep === s.id;
                    const isCompleted = currentStep > s.id;
                    return (
                        <React.Fragment key={s.id}>
                            <View style={styles.stepNode}>
                                <View style={[
                                    styles.stepCircle,
                                    isActive && { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
                                    isCompleted && { backgroundColor: COLORS.success, borderColor: COLORS.success }
                                ]}>
                                    {isCompleted ? (
                                        <Icon name="check" size={10} color={COLORS.white} />
                                    ) : (
                                        <Text style={[styles.stepNumber, isActive && { color: COLORS.white }]}>
                                            {s.id}
                                        </Text>
                                    )}
                                </View>
                                <Text style={[styles.stepTitle, isActive && { fontWeight: '700', color: COLORS.title }]}>
                                    {s.title}
                                </Text>
                            </View>
                            {idx < steps.length - 1 && (
                                <View style={[
                                    styles.stepConnector,
                                    isCompleted && { backgroundColor: COLORS.success }
                                ]} />
                            )}
                        </React.Fragment>
                    );
                })}
            </View>
        );
    };

    // Header Trigger
    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color={COLORS.title} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Post-Unloading Details</Text>
            {roleLoading && <ActivityIndicator size="small" color={COLORS.primary} style={{ marginLeft: 'auto' }} />}
            {!roleLoading && (
                <View style={[styles.roleBadge, { backgroundColor: myRole === 'seller' ? '#FFF7E6' : '#EEF2FF' }]}>
                    <Text style={[styles.roleBadgeText, { color: myRole === 'seller' ? '#FFB020' : COLORS.primary }]}>
                        {myRole.toUpperCase()}
                    </Text>
                </View>
            )}
        </View>
    );

    // Selected truck summary info
    const renderSelectedRecordInfo = () => {
        const record = contract || selectedLoadingRecord;
        if (!record) return null;

        return (
            <View style={styles.card}>
                <Text style={styles.label}>Selected Loading Details</Text>
                <View style={styles.selectedInfoGrid}>
                    <View style={styles.selectedInfoCol}>
                        <Text style={styles.selectedInfoLabel}>CONTRACT</Text>
                        <Text style={styles.selectedInfoValue}>{record.contract_number || record.contract_no || 'N/A'}</Text>
                    </View>
                    <View style={styles.selectedInfoCol}>
                        <Text style={styles.selectedInfoLabel}>TRUCK</Text>
                        <Text style={styles.selectedInfoValue}>{record.truck_no || 'N/A'}</Text>
                    </View>
                    <View style={styles.selectedInfoCol}>
                        <Text style={styles.selectedInfoLabel}>DRIVER</Text>
                        <Text style={styles.selectedInfoValue}>{record.driver_name || 'N/A'}</Text>
                    </View>
                    <View style={styles.selectedInfoCol}>
                        <Text style={styles.selectedInfoLabel}>LOADED DATE</Text>
                        <Text style={styles.selectedInfoValue}>{fmtDate(record.date_of_loading)}</Text>
                    </View>
                </View>
            </View>
        );
    };

    // Stage A: Input quantities form (Buyer)
    const renderStageAInputForm = () => {
        if (myRole !== 'buyer') {
            return (
                <View style={styles.card}>
                    <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginVertical: 10 }}>
                        Waiting for Buyer to submit Stage A Unloading quantities.
                    </Text>
                </View>
            );
        }

        return (
            <View style={styles.card}>
                <Text style={styles.label}>Stage A: buyer initiation</Text>
                <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.8, marginBottom: 15 }}>
                    Capture destination quantities and shortfall amount first. Final documents will be submitted later in Stage B.
                </Text>

                <Text style={[styles.label, { fontSize: 13, color: COLORS.primary }]}>Commodity Breakdown *</Text>
                {selectedCommodities.map((comm, idx) => {
                    const entry = commodityEntries[idx] || { selected: true, received_qty: '' };
                    const loaded = parseFloat(comm.loaded_quantity || 0);
                    const received = parseFloat(entry.received_qty || 0);
                    const shortfall = Math.max(0, loaded - (isNaN(received) ? 0 : received));
                    const shortfallAmt = shortfall * parseFloat(comm.price || 0);

                    return (
                        <View key={idx} style={styles.commodityEntryBox}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                                <TouchableOpacity
                                    onPress={() => {
                                        const updated = [...commodityEntries];
                                        updated[idx] = { ...entry, selected: !entry.selected };
                                        setCommodityEntries(updated);
                                    }}
                                    style={[styles.checkbox, { backgroundColor: entry.selected ? '#3feb36ff' : 'transparent', borderColor: entry.selected ? '#3feb36ff' : COLORS.borderColor }]}
                                >
                                    {entry.selected && <Icon name="check" size={12} color={COLORS.white} />}
                                </TouchableOpacity>
                                <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 13, flex: 1 }}>
                                    {comm.category?.category_name} › {comm.subcategory?.subcategory_name} › {comm.variety?.variety_name || 'Variety'}
                                </Text>
                            </View>

                            {entry.selected && (
                                <View style={{ gap: 10, marginTop: 4 }}>
                                    <View style={styles.inlineStatsRow}>
                                        <View style={styles.inlineCol}>
                                            <Text style={styles.inlineLabel}>CONTRACT PRICE</Text>
                                            <Text style={styles.inlineValue}>₹{comm.price} / {comm.loaded_quantity_unit}</Text>
                                        </View>
                                        <View style={styles.inlineCol}>
                                            <Text style={styles.inlineLabel}>LOADED QTY</Text>
                                            <Text style={styles.inlineValue}>{loaded} {comm.loaded_quantity_unit}</Text>
                                        </View>
                                    </View>

                                    <View style={{ marginTop: 6 }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontWeight: '600', marginBottom: 4 }}>RECEIVED AT DESTINATION ({comm.loaded_quantity_unit})*</Text>
                                        <TextInput
                                            style={styles.formInputReceived}
                                            placeholder="0.00"
                                            keyboardType="numeric"
                                            value={entry.received_qty || ''}
                                            onChangeText={(text) => {
                                                const sanitized = text.replace(/[^0-9.]/g, '');
                                                const updated = [...commodityEntries];
                                                updated[idx] = { ...entry, received_qty: sanitized };
                                                setCommodityEntries(updated);
                                            }}
                                        />
                                    </View>

                                    {entry.received_qty !== '' && (
                                        <View style={styles.shortfallEstBox}>
                                            <Text style={{ ...FONTS.fontXs, color: '#f46a6a', fontWeight: '700' }}>
                                                Shortfall: {shortfall.toFixed(2)} {comm.loaded_quantity_unit}
                                            </Text>
                                            <Text style={{ ...FONTS.fontXs, color: '#f46a6a', fontWeight: '700' }}>
                                                Shortfall Amt: {fmtAmount(shortfallAmt)}
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            )}
                        </View>
                    );
                })}

                {/* Date of Completion */}
                <View style={{ marginTop: 10 }}>
                    <Text style={styles.label}>Date of Completion</Text>
                    <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.datePickerTrigger}>
                        <Text style={{ ...FONTS.font, color: COLORS.title }}>
                            {format(completionDate, 'dd-MM-yyyy')}
                        </Text>
                        <Icon name="calendar" size={18} color={COLORS.primary} />
                    </TouchableOpacity>
                </View>

                {/* Sum Widgets (Matching Web Screenshot) */}
                <View style={{ marginTop: 15, gap: 10 }}>
                    <View style={styles.summaryReadBox}>
                        <Text style={styles.summaryReadLabel}>Quantity at Destination</Text>
                        <Text style={styles.summaryReadValue}>{stageASummary.qtyAtDestination.toFixed(2)} {stageASummary.unit}</Text>
                    </View>

                    <View style={styles.summaryReadBox}>
                        <Text style={styles.summaryReadLabel}>Shortfall Quantity</Text>
                        <Text style={[styles.summaryReadValue, { color: '#f46a6a' }]}>{stageASummary.shortfallQty.toFixed(2)} {stageASummary.unit}</Text>
                    </View>

                    <View style={styles.summaryReadBox}>
                        <Text style={styles.summaryReadLabel}>Total Shortfall Amount</Text>
                        <Text style={[styles.summaryReadValue, { color: '#f46a6a' }]}>{fmtAmount(stageASummary.shortfallAmt)}</Text>
                    </View>
                </View>

                {/* Remarks */}
                <View style={{ marginTop: 15 }}>
                    <Text style={styles.label}>Remarks</Text>
                    <TextInput
                        style={styles.remarksInput}
                        placeholder="Awaiting seller liability choice"
                        placeholderTextColor={COLORS.label}
                        multiline
                        numberOfLines={3}
                        value={stageARemarks}
                        onChangeText={setStageARemarks}
                    />
                </View>

                {/* Submit Action */}
                <TouchableOpacity
                    onPress={handleStageASubmit}
                    disabled={submitLoading}
                    style={[styles.submitBtn, { backgroundColor: submitLoading ? COLORS.borderColor : COLORS.primary, marginTop: 20 }]}
                >
                    {submitLoading ? (
                        <ActivityIndicator size="small" color={COLORS.white} />
                    ) : (
                        <>
                            <Text style={styles.submitBtnText}>Submit Stage A</Text>
                            <Icon name="check-circle" size={16} color={COLORS.white} />
                        </>
                    )}
                </TouchableOpacity>
            </View>
        );
    };

    const renderDocumentSection = (title, file) => {
        if (!file) {
            return (
                <View style={styles.noFileCard}>
                    <Icon name="file" size={18} color={'#8A8A8F'} style={{ marginBottom: 4 }} />
                    <Text style={{ ...FONTS.fontXs, color: '#8A8A8F', textAlign: 'center' }}>{title} not available</Text>
                </View>
            );
        }

        return (
            <View style={styles.fileCard}>
                <View style={styles.fileIconWrapper}>
                    <Icon name="file-text" size={18} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 12 }} numberOfLines={1}>
                        {title}
                    </Text>
                </View>
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => handleDocumentView(file)}
                    disabled={!!docViewLoading[`view:${file}`]}
                    style={styles.viewFileBtn}
                >
                    <Text style={styles.docActionLink}>
                        {docViewLoading[`view:${file}`] ? 'Loading...' : 'View'}
                    </Text>
                </TouchableOpacity>
            </View>
        );
    };

    const renderSummaryCard = (label, value, textColor = COLORS.title) => (
        <View style={styles.summaryGridCard}>
            <Text style={styles.summaryGridLabel}>{label}</Text>
            <Text style={[styles.summaryGridValue, { color: textColor }]} numberOfLines={1}>{value || '—'}</Text>
        </View>
    );

    // Summary Card showing active post detail status
    const renderActivePostDetailSummary = () => {
        if (!postDetail) return null;

        const stage = postDetail.lifecycle_stage || 'stage_a';
        const stageMeta = STAGE_META[stage] || STAGE_META.stage_a;
        const statusOfClaim = postDetail.status_of_claim || 'pending';
        const statusMeta = POST_STATE[statusOfClaim] || POST_STATE.pending;

        const shortfallVal = postDetail.total_shortfall_amount || 0;
        const claimTotal = postDetail.total_amount_of_deduction_claimed || 0;
        const acceptedAmt = postDetail.accepted_amount || 0;
        const disputedAmt = postDetail.disputed_amount || 0;
        const settlementStatus = postDetail.settlement_status || 'pending';

        return (
            <View style={styles.card}>
                {/* Header Badge Row */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
                        <View style={[styles.stageBadge, { backgroundColor: stageMeta.bg }]}>
                            <Text style={[styles.stageBadgeText, { color: stageMeta.color }]}>{stageMeta.title}</Text>
                        </View>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text, fontWeight: '500', flexShrink: 1 }} numberOfLines={1}>
                            {stageMeta.subtitle}
                        </Text>
                    </View>
                    <View style={[styles.statusBadgeClaim, { backgroundColor: statusMeta.bg }]}>
                        <Icon name={statusMeta.icon} size={11} color={statusMeta.color} style={{ marginRight: 4 }} />
                        <Text style={[styles.statusBadgeClaimText, { color: statusMeta.color }]}>
                            {statusMeta.label.toUpperCase()}
                        </Text>
                    </View>
                </View>

                {/* 8 Status Cards Grid */}
                <View style={styles.summaryGridContainer}>
                    {renderSummaryCard("COMPLETION DATE", fmtDate(postDetail.date_of_completion_of_unloading))}
                    {renderSummaryCard("QTY AT DESTINATION", postDetail.quantity_at_destination ? `${postDetail.quantity_at_destination} ${postDetail.quantity_unit || ''}` : null)}
                    {renderSummaryCard("SHORTFALL QTY", postDetail.shortfall_in_quantity ? `${postDetail.shortfall_in_quantity} ${postDetail.shortfall_quantity_unit || ''}` : null, '#f46a6a')}
                    {renderSummaryCard("SHORTFALL AMOUNT", fmtAmount(shortfallVal), '#f46a6a')}
                    {renderSummaryCard("CLAIM TOTAL", fmtAmount(claimTotal), claimTotal > 0 ? '#f46a6a' : COLORS.primary)}
                    {renderSummaryCard("ACCEPTED AMOUNT", fmtAmount(acceptedAmt), '#34c38f')}
                    {renderSummaryCard("DISPUTED AMOUNT", fmtAmount(disputedAmt), '#f46a6a')}
                    {renderSummaryCard("SETTLEMENT", settlementStatus.toUpperCase(), settlementStatus === 'settled' ? '#34c38f' : '#FFB020')}
                </View>

                {/* Deadlines Section */}
                <View style={{ marginTop: 15, gap: 10 }}>
                    <View style={styles.deadlineCard}>
                        <Icon name="clock" size={14} color="#FFB020" style={{ marginRight: 8 }} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.deadlineLabel}>LIABILITY RESPONSE DEADLINE</Text>
                            <Text style={styles.deadlineValue}>{fmtDateTime(postDetail.liability_response_deadline)}</Text>
                        </View>
                    </View>
                    <View style={styles.deadlineCard}>
                        <Icon name="clock" size={14} color="#50a5f1" style={{ marginRight: 8 }} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.deadlineLabel}>CLAIM AUTO-ACCEPT DEADLINE</Text>
                            <Text style={styles.deadlineValue}>{fmtDateTime(postDetail.claim_auto_accept_deadline)}</Text>
                        </View>
                    </View>
                </View>

                {/* Banners based on Liability Choice */}
                {postDetail.seller_liability_choice && (
                    <View style={[
                        styles.liabilityBanner,
                        {
                            backgroundColor: postDetail.seller_liability_choice === 'seller_payable' ? '#FEF2F2' : '#EFF6FF',
                            borderColor: postDetail.seller_liability_choice === 'seller_payable' ? '#FCA5A5' : '#93C5FD'
                        }
                    ]}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                            <Icon
                                name={postDetail.seller_liability_choice === 'seller_payable' ? 'alert-triangle' : 'info'}
                                size={14}
                                color={postDetail.seller_liability_choice === 'seller_payable' ? '#B91C1C' : '#1D4ED8'}
                                style={{ marginRight: 6 }}
                            />
                            <Text style={[
                                styles.liabilityBannerTitle,
                                { color: postDetail.seller_liability_choice === 'seller_payable' ? '#B91C1C' : '#1D4ED8' }
                            ]}>
                                {postDetail.seller_liability_choice === 'seller_payable' ? 'Seller is liable for shortfall' : 'Transporter is liable for shortfall'}
                            </Text>
                        </View>
                        <Text style={styles.liabilityBannerText}>
                            {postDetail.seller_liability_choice === 'seller_payable'
                                ? 'Buyer can now submit the final report. A SHORTFALL claim head is mandatory.'
                                : 'Buyer can submit the final report. SHORTFALL head is optional in this case.'}
                        </Text>
                    </View>
                )}

                {/* Remarks Card */}
                {postDetail.remarks ? (
                    <View style={styles.remarksDisplayCard}>
                        <Text style={styles.remarksDisplayTitle}>Buyer Remarks</Text>
                        <Text style={styles.remarksDisplayText}>{postDetail.remarks}</Text>
                    </View>
                ) : null}

                {/* Commodity Breakdown Table/List */}
                {postDetail.commodities && postDetail.commodities.length > 0 && (
                    <View style={{ marginTop: 20 }}>
                        <Text style={[styles.label, { marginBottom: 10 }]}>Commodity Breakdown</Text>
                        {postDetail.commodities.map((comm, cidx) => {
                            const loaded = parseFloat(comm.loaded_quantity || 0);
                            const received = parseFloat(comm.quantity_at_destination || 0);
                            const shortfall = parseFloat(comm.shortfall_in_quantity || 0);
                            const price = parseFloat(comm.price || comm.contractCommodityDetail?.price || 0);
                            const shortfallAmt = shortfall * price;

                            return (
                                <View key={cidx} style={styles.commodityDetailCard}>
                                    <Text style={styles.commodityDetailTitle}>
                                        {comm.category?.category_name || comm.commodityCategory?.category_name || 'Commodity'} › {comm.subcategory?.subcategory_name || comm.commoditySubcategory?.subcategory_name || 'Subcategory'}
                                    </Text>
                                    <View style={styles.commodityDetailGrid}>
                                        <View style={styles.commodityDetailCol}>
                                            <Text style={styles.commodityDetailLabel}>LOADED QTY</Text>
                                            <Text style={styles.commodityDetailValue}>{loaded} {comm.quantity_unit || 'MT'}</Text>
                                        </View>
                                        <View style={styles.commodityDetailCol}>
                                            <Text style={styles.commodityDetailLabel}>RECEIVED QTY</Text>
                                            <Text style={styles.commodityDetailValue}>{received} {comm.quantity_unit || 'MT'}</Text>
                                        </View>
                                        <View style={styles.commodityDetailCol}>
                                            <Text style={[styles.commodityDetailLabel, { color: '#f46a6a' }]}>SHORTFALL</Text>
                                            <Text style={[styles.commodityDetailValue, { color: '#f46a6a' }]}>{shortfall} {comm.shortfall_quantity_unit || comm.quantity_unit || 'MT'}</Text>
                                        </View>
                                        <View style={styles.commodityDetailCol}>
                                            <Text style={[styles.commodityDetailLabel, { color: '#f46a6a' }]}>SHORTFALL AMT</Text>
                                            <Text style={[styles.commodityDetailValue, { color: '#f46a6a' }]}>{fmtAmount(shortfallAmt)}</Text>
                                        </View>
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                )}

                {/* Final Report Attached Documents */}
                {(postDetail.final_weight_scale_ticket || postDetail.final_quality_report || postDetail.deduction_discount_calculation) ? (
                    <View style={{ marginTop: 20 }}>
                        <Text style={[styles.label, { marginBottom: 10 }]}>Final Report Documents</Text>
                        {renderDocumentSection('Final Weight Scale Ticket', postDetail.final_weight_scale_ticket)}
                        {renderDocumentSection('Final Quality Report', postDetail.final_quality_report)}
                        {renderDocumentSection('Deduction Calculation Sheet', postDetail.deduction_discount_calculation)}
                    </View>
                ) : null}
            </View>
        );
    };

    // Liability Selector Card (Seller choice)
    const renderLiabilityChoicePanel = () => {
        if (!postDetail || postDetail.seller_liability_choice || postDetail.lifecycle_stage !== 'stage_a') return null;

        if (myRole !== 'seller') {
            return (
                <View style={styles.card}>
                    <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center' }}>
                        Waiting for Seller to choose liability for shortfall.
                    </Text>
                </View>
            );
        }

        return (
            <View style={styles.card}>
                <Text style={styles.label}>Liability Decision Required</Text>
                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 15 }}>
                    Please review Stage A shortfall values and accept/decline liability.
                </Text>

                <View style={{ gap: 12 }}>
                    <TouchableOpacity
                        onPress={() => handleLiabilityChoice('seller_payable')}
                        disabled={submittingLiabilityChoice}
                        style={[styles.liabilityBtn, { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' }]}
                    >
                        {submittingLiabilityChoice ? (
                            <ActivityIndicator size="small" color="#B91C1C" />
                        ) : (
                            <>
                                <Icon name="user" size={16} color="#B91C1C" />
                                <Text style={[styles.liabilityBtnText, { color: '#B91C1C' }]}>Seller is Liable (Pay Shortfall)</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => handleLiabilityChoice('transporter_payable')}
                        disabled={submittingLiabilityChoice}
                        style={[styles.liabilityBtn, { backgroundColor: '#EFF6FF', borderColor: '#93C5FD' }]}
                    >
                        {submittingLiabilityChoice ? (
                            <ActivityIndicator size="small" color="#1D4ED8" />
                        ) : (
                            <>
                                <Icon name="truck" size={16} color="#1D4ED8" />
                                <Text style={[styles.liabilityBtnText, { color: '#1D4ED8' }]}>Transporter is Liable</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    // Render local picked file item row
    const renderPickedFileItem = (title, fileState, setter) => (
        <View style={styles.fileItemBox}>
            <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={{ ...FONTS.fontBold, fontSize: 13, color: COLORS.title }}>{title}</Text>
                {fileState ? (
                    <Text style={{ ...FONTS.fontXs, color: COLORS.success }} numberOfLines={1}>
                        ✓ Selected: {fileState.name}
                    </Text>
                ) : (
                    <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>No document uploaded*</Text>
                )}
            </View>
            <TouchableOpacity
                onPress={() => handlePickFile(setter)}
                style={styles.filePickBtn}
            >
                <Icon name="upload" size={14} color={COLORS.primary} />
                <Text style={{ ...FONTS.fontXs, color: COLORS.primary, fontWeight: '700' }}>Upload</Text>
            </TouchableOpacity>
        </View>
    );

    // Stage B: Submit final report & claim heads (Buyer)
    const renderStageBForm = () => {
        if (!postDetail || postDetail.lifecycle_stage !== 'stage_a' || !postDetail.seller_liability_choice) return null;

        if (myRole !== 'buyer') {
            return (
                <View style={styles.card}>
                    <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center' }}>
                        Waiting for Buyer to upload reports and submit Claim Heads (Stage B).
                    </Text>
                </View>
            );
        }

        return (
            <View style={styles.card}>
                <Text style={styles.label}>Stage B: Upload Reports & Claims</Text>

                {/* Uploads */}
                <View style={{ gap: 12, marginBottom: 20 }}>
                    {renderPickedFileItem("Final Weight Scale Ticket*", weightFile, setWeightFile)}
                    {renderPickedFileItem("Final Quality Report*", qualityFile, setQualityFile)}
                    {renderPickedFileItem("Deduction Sheet Calculation*", deductionFile, setDeductionFile)}
                </View>

                {/* Claim Heads Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, borderTopWidth: 1, borderTopColor: COLORS.borderColor, paddingTop: 15 }}>
                    <Text style={styles.label}>Claim Heads</Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TouchableOpacity onPress={addQualityHead} style={styles.addHeadBtn}>
                            <Text style={styles.addHeadBtnText}>+ Quality</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={addCustomHead} style={styles.addHeadBtn}>
                            <Text style={styles.addHeadBtnText}>+ Custom</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Claim Heads List */}
                {claimHeadsDraft.map((head, idx) => {
                    const isShortfall = head.claim_head_code === 'SHORTFALL';

                    return (
                        <View key={head.localId || idx} style={styles.claimHeadDraftCard}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                <View style={[styles.inlineBadge, { backgroundColor: isShortfall ? '#FEE2E2' : '#EEF2FF' }]}>
                                    <Text style={[styles.inlineBadgeText, { color: isShortfall ? '#B91C1C' : COLORS.primary }]}>
                                        {head.claim_head_code}
                                    </Text>
                                </View>
                                {!isShortfall && (
                                    <TouchableOpacity onPress={() => removeClaimHead(head.localId)} style={{ padding: 4 }}>
                                        <Icon name="trash" size={14} color="#f46a6a" />
                                    </TouchableOpacity>
                                )}
                            </View>

                            <View style={{ gap: 10 }}>
                                {!isShortfall && (
                                    <View style={styles.draftInputBox}>
                                        <Text style={styles.draftInputLabel}>Head Name*</Text>
                                        <TextInput
                                            style={styles.draftInput}
                                            value={head.claim_head_name}
                                            onChangeText={(v) => updateClaimHeadDraft(head.localId, 'claim_head_name', v)}
                                            placeholder="Enter Claim Name"
                                        />
                                    </View>
                                )}

                                <View style={styles.draftInputBox}>
                                    <Text style={styles.draftInputLabel}>Claim Amount (₹)*</Text>
                                    <TextInput
                                        style={styles.draftInput}
                                        value={head.claim_amount}
                                        keyboardType="numeric"
                                        editable={!isShortfall}
                                        onChangeText={(v) => {
                                            const sanitized = v.replace(/[^0-9.]/g, '');
                                            updateClaimHeadDraft(head.localId, 'claim_amount', sanitized);
                                        }}
                                        placeholder="0.00"
                                    />
                                </View>

                                <View style={styles.draftInputBox}>
                                    <Text style={styles.draftInputLabel}>Reason / Basis of Claim</Text>
                                    <TextInput
                                        style={[styles.draftInput, { height: 60 }]}
                                        multiline
                                        value={head.basis_for_claim}
                                        onChangeText={(v) => updateClaimHeadDraft(head.localId, 'basis_for_claim', v)}
                                        placeholder="Reason details..."
                                    />
                                </View>

                                {/* Supporting Doc Picker */}
                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                                    <Text style={{ fontSize: 10, color: COLORS.text, maxWidth: '60%' }} numberOfLines={1}>
                                        {head.supportingFile ? `✓ File: ${head.supportingFile.name}` : 'No supporting file uploaded'}
                                    </Text>
                                    <TouchableOpacity
                                        onPress={() => handlePickFile((f) => updateClaimHeadDraft(head.localId, 'supportingFile', f))}
                                        style={[styles.filePickBtn, { paddingVertical: 4 }]}
                                    >
                                        <Icon name="file" size={10} color={COLORS.primary} />
                                        <Text style={{ fontSize: 9, color: COLORS.primary }}>Add File</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    );
                })}

                {/* Submit Stage B Button */}
                <TouchableOpacity
                    onPress={handleFinalReportSubmit}
                    disabled={submittingFinalReport}
                    style={[styles.submitBtn, { backgroundColor: submittingFinalReport ? COLORS.borderColor : '#0ab39c', marginTop: 20 }]}
                >
                    {submittingFinalReport ? (
                        <ActivityIndicator size="small" color={COLORS.white} />
                    ) : (
                        <>
                            <Text style={styles.submitBtnText}>Submit Final Report (Stage B)</Text>
                            <Icon name="check-circle" size={16} color={COLORS.white} />
                        </>
                    )}
                </TouchableOpacity>
            </View>
        );
    };

    // Stage B: Display final reports and claim heads checklist (Seller decisions)
    const renderStageBDecisions = () => {
        if (!postDetail) return null;

        const weightUrl = postDetail.final_weight_scale_ticket;
        const qualityUrl = postDetail.final_quality_report;
        const deductionUrl = postDetail.deduction_discount_calculation;
        const claimHeads = postDetail.claimHeads || postDetail.claim_heads || [];
        const hasFinalReport = !!(weightUrl || qualityUrl || deductionUrl);

        if (!hasFinalReport && claimHeads.length === 0) return null;

        return (
            <View style={{ marginTop: 15 }}>
                {/* Final Report Documents Section */}
                {hasFinalReport && (
                    <View style={styles.card}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>Final Report Documents</Text>
                            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                                {weightUrl && (
                                    <TouchableOpacity
                                        onPress={() => handleDocumentView(weightUrl)}
                                        disabled={!!docViewLoading[`view:${weightUrl}`]}
                                        style={[styles.inlineDocBtn, { backgroundColor: '#eef0fb' }]}
                                    >
                                        <Icon name="file" size={10} color="#556ee6" style={{ marginRight: 3 }} />
                                        <Text style={[styles.inlineDocBtnText, { color: '#556ee6' }]}>
                                            {docViewLoading[`view:${weightUrl}`] ? '...' : 'Final Weight Ticket'}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                                {qualityUrl && (
                                    <TouchableOpacity
                                        onPress={() => handleDocumentView(qualityUrl)}
                                        disabled={!!docViewLoading[`view:${qualityUrl}`]}
                                        style={[styles.inlineDocBtn, { backgroundColor: '#eafbf4' }]}
                                    >
                                        <Icon name="file" size={10} color="#34c38f" style={{ marginRight: 3 }} />
                                        <Text style={[styles.inlineDocBtnText, { color: '#34c38f' }]}>
                                            {docViewLoading[`view:${qualityUrl}`] ? '...' : 'Final Quality Report'}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                                {deductionUrl && (
                                    <TouchableOpacity
                                        onPress={() => handleDocumentView(deductionUrl)}
                                        disabled={!!docViewLoading[`view:${deductionUrl}`]}
                                        style={[styles.inlineDocBtn, { backgroundColor: '#fff8ec' }]}
                                    >
                                        <Icon name="file" size={10} color="#f1b44c" style={{ marginRight: 3 }} />
                                        <Text style={[styles.inlineDocBtnText, { color: '#f1b44c' }]}>
                                            {docViewLoading[`view:${deductionUrl}`] ? '...' : 'Deduction Calc'}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    </View>
                )}

                {/* Claim Heads Section */}
                {claimHeads.length > 0 && (
                    <View style={styles.card}>
                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>Claim Heads</Text>
                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.8, marginBottom: 12 }}>
                            Each claim head is decided independently by the seller within 5 days.
                        </Text>

                        {claimHeads.map((head, idx) => {
                            const status = head.seller_response_status || head.status_of_claim || 'pending';
                            const isPending = status === 'pending';
                            const docUrl = head.supporting_documents;

                            let statusBg = '#FFF7E6', statusColor = '#FFB020';
                            if (status === 'accepted') { statusBg = '#E6F7ED'; statusColor = COLORS.success; }
                            if (status === 'rejected') { statusBg = '#FFF0F0'; statusColor = COLORS.danger; }
                            if (status === 'partial') { statusBg = '#EEF2FF'; statusColor = COLORS.primary; }

                            const sellerAmt = head.hasOwnProperty('seller_response_amount') ? head.seller_response_amount : head.accepted_amount;

                            return (
                                <View key={head.id || idx} style={styles.claimHeadCard}>
                                    {/* Title & Status Badge row */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                                        <View style={{ flex: 1, marginRight: 8 }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                                <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 13 }}>{head.claim_head_name}</Text>
                                                <View style={[styles.statusTag, { backgroundColor: statusBg, paddingVertical: 2, paddingHorizontal: 6 }]}>
                                                    <Text style={{ fontSize: 8, fontWeight: '700', color: statusColor, textTransform: 'uppercase' }}>
                                                        {status}
                                                    </Text>
                                                </View>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>{head.claim_head_code}</Text>
                                            </View>
                                            {head.basis_for_claim ? (
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginTop: 4 }}>{head.basis_for_claim}</Text>
                                            ) : null}
                                        </View>

                                        {/* Claim Amounts */}
                                        <View style={{ alignItems: 'flex-end' }}>
                                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 13 }}>{fmtAmount(head.claim_amount)}</Text>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginTop: 2 }}>Seller amount: {fmtAmount(sellerAmt)}</Text>
                                        </View>
                                    </View>

                                    {/* Supporting Document View Link */}
                                    {docUrl && (
                                        <TouchableOpacity
                                            onPress={() => handleDocumentView(docUrl)}
                                            disabled={!!docViewLoading[`view:${docUrl}`]}
                                            style={styles.supportingDocBtn}
                                        >
                                            <Icon name="file" size={10} color="#556ee6" style={{ marginRight: 4 }} />
                                            <Text style={styles.supportingDocBtnText}>
                                                {docViewLoading[`view:${docUrl}`] ? 'Loading...' : 'Supporting Document'}
                                            </Text>
                                        </TouchableOpacity>
                                    )}

                                    {/* Seller Remarks & Response Time */}
                                    {(head.seller_remarks || head.rejection_reason || head.response_received_at || head.responded_at) ? (
                                        <View style={styles.claimResponseTimeBox}>
                                            {(head.seller_remarks || head.rejection_reason) ? (
                                                <Text style={{ fontSize: 12, color: COLORS.text, marginBottom: 4 }}>
                                                    {head.seller_remarks || head.rejection_reason}
                                                </Text>
                                            ) : null}
                                            {(head.response_received_at || head.responded_at) ? (
                                                <Text style={{ fontSize: 11, color: '#9ca3af' }}>
                                                    Responded at {fmtDateTime(head.response_received_at || head.responded_at)}
                                                </Text>
                                            ) : null}
                                        </View>
                                    ) : null}

                                    {/* Seller Action Buttons */}
                                    {isPending && myRole === 'seller' && (
                                        <TouchableOpacity
                                            onPress={() => triggerDecisionModal(head)}
                                            style={styles.decisionTriggerBtn}
                                        >
                                            <Icon name="edit-3" size={12} color={COLORS.white} />
                                            <Text style={styles.decisionTriggerBtnText}>Respond to Claim</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            );
                        })}
                    </View>
                )}
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {renderHeader()}

            {/* Stepper Progress bar */}
            {(selectedLoadingRecord || contract) && renderStepper()}

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {loadingPostDetail || roleLoading ? (
                    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 50 }}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={{ ...FONTS.font, color: COLORS.label, marginTop: 10 }}>Loading details...</Text>
                    </View>
                ) : (
                    <>
                        {/* 1. Truck Search */}
                        {!selectedLoadingRecord && !contract && !postDetail && (
                            <>
                                {renderStats()}
                                <View style={styles.card}>
                                    <Text style={styles.label}>Truck Search</Text>
                                    <TruckSearchInput
                                        value={truckNumber}
                                        onChangeText={(text) => {
                                            setTruckNumber(text);
                                            setShowSuggestions(true);
                                        }}
                                        onSearch={handleSearch}
                                        loading={searchLoading || isFetchingLoadings}
                                    />

                                    {showSuggestions && groupedSuggestions.length > 0 && (
                                        <View style={styles.suggestionsList}>
                                            <Text style={{ ...FONTS.fontSm, color: COLORS.label, marginVertical: 8, fontWeight: '600' }}>
                                                {truckNumber ? 'Matching Contracts' : 'Available Loadings'}
                                            </Text>
                                            {groupedSuggestions.map((group, groupIdx) => {
                                                const isExpanded = !!expandedContracts[group.contract_number];
                                                const displayTrucks = group.trucks.slice(0, 2).join(', ') + (group.trucks.length > 2 ? '...' : '');

                                                return (
                                                    <View key={groupIdx} style={styles.groupedCard}>
                                                        <View style={styles.groupedHeader}>
                                                            <View style={styles.groupedHeaderLeft}>
                                                                <View style={styles.groupedIconCircle}>
                                                                    <Icon name="file-text" size={16} color={COLORS.primary} />
                                                                </View>
                                                                <View style={{ marginLeft: 10, flex: 1 }}>
                                                                    <Text style={styles.groupedContractNo} numberOfLines={1}>{group.contract_number}</Text>
                                                                    <Text style={styles.groupedContractSubtitle}>
                                                                        {group.trips.length} {group.trips.length === 1 ? 'trip' : 'trips'} • {group.trucks.length} {group.trucks.length === 1 ? 'truck' : 'trucks'}
                                                                    </Text>
                                                                </View>
                                                            </View>

                                                            <View style={styles.groupedBadgesRow}>
                                                                <View style={[styles.inlineBadge, { backgroundColor: '#E6F7ED' }]}>
                                                                    <Text style={[styles.inlineBadgeText, { color: COLORS.success }]}>{group.trips.length} Trips</Text>
                                                                </View>
                                                                <View style={[styles.inlineBadge, { backgroundColor: '#FFF7E6' }]}>
                                                                    <Text style={[styles.inlineBadgeText, { color: '#FFB020' }]}>{group.totalQuantity} MT</Text>
                                                                </View>
                                                            </View>
                                                        </View>

                                                        <View style={styles.groupedFooter}>
                                                            <Text style={styles.groupedTrucksText} numberOfLines={1}>
                                                                Truck: <Text style={{ fontWeight: '700', color: COLORS.title }}>{displayTrucks || 'N/A'}</Text>
                                                            </Text>

                                                            {group.trips.length > 1 ? (
                                                                <TouchableOpacity
                                                                    activeOpacity={0.8}
                                                                    onPress={() => setExpandedContracts({ ...expandedContracts, [group.contract_number]: !isExpanded })}
                                                                    style={styles.expandToggleBtn}
                                                                >
                                                                    <Text style={styles.expandToggleText}>{isExpanded ? 'Collapse' : 'Expand'}</Text>
                                                                    <Icon name={isExpanded ? 'chevron-up' : 'chevron-down'} size={14} color={COLORS.primary} style={{ marginLeft: 4 }} />
                                                                </TouchableOpacity>
                                                            ) : (
                                                                <TouchableOpacity
                                                                    activeOpacity={0.8}
                                                                    onPress={() => handleSelectRecord(group.trips[0])}
                                                                    style={styles.actionSelectBtn}
                                                                >
                                                                    <Text style={styles.actionSelectText}>Select</Text>
                                                                </TouchableOpacity>
                                                            )}
                                                        </View>

                                                        {/* Expanded trips list */}
                                                        {isExpanded && group.trips.length > 1 && (
                                                            <View style={styles.expandedTripsContainer}>
                                                                <View style={styles.expandedDivider} />
                                                                {group.trips.map((trip, tripIdx) => (
                                                                    <View key={tripIdx} style={styles.tripRowItem}>
                                                                        <View style={{ flex: 1, marginRight: 8 }}>
                                                                            <Text style={styles.tripTruckNo}>Trip #{tripIdx + 1}: {trip.truck_no}</Text>
                                                                            <Text style={styles.tripDriverText} numberOfLines={1}>
                                                                                {trip.driver_name || 'No Name'} • {trip.driver_mobile_no || 'No Mobile'}
                                                                            </Text>
                                                                        </View>
                                                                        <TouchableOpacity
                                                                            activeOpacity={0.8}
                                                                            onPress={() => handleSelectRecord(trip)}
                                                                            style={styles.actionSelectBtn}
                                                                        >
                                                                            <Text style={styles.actionSelectText}>Select</Text>
                                                                        </TouchableOpacity>
                                                                    </View>
                                                                ))}
                                                            </View>
                                                        )}
                                                    </View>
                                                );
                                            })}
                                        </View>
                                    )}
                                </View>
                            </>
                        )}

                        {/* 2. Active Selection Summary */}
                        {(selectedLoadingRecord || contract) && (
                            <>
                                {renderSelectedRecordInfo()}

                                {/* 3. Post Detail workflow states */}
                                {postDetail ? (
                                    <>
                                        {renderActivePostDetailSummary()}
                                        {renderLiabilityChoicePanel()}
                                        {renderStageBForm()}
                                        {renderStageBDecisions()}
                                    </>
                                ) : (
                                    /* No active workflow: show Stage A form (Buyer) */
                                    renderStageAInputForm()
                                )}
                            </>
                        )}
                    </>
                )}
            </ScrollView>

            {/* Date Picker Component */}
            {showDatePicker && (
                <DateTimePicker
                    value={completionDate}
                    mode="date"
                    display="default"
                    onChange={onCompletionDateChange}
                />
            )}

            {/* Seller Claim Head Decision Modal Dialog */}
            <Modal
                visible={decisionModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setDecisionModalVisible(false)}
            >
                <View style={styles.detailsModalOverlay}>
                    <View style={styles.decisionModalContent}>
                        <View style={styles.decisionHeader}>
                            <Text style={styles.decisionHeaderTitle}>Respond to: {activeClaimHead?.claim_head_name}</Text>
                            <TouchableOpacity onPress={() => setDecisionModalVisible(false)}>
                                <Icon name="x" size={20} color={COLORS.title} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 12 }}>
                                Claim Amount: <Text style={{ fontWeight: '700', color: COLORS.primary }}>{fmtAmount(activeClaimHead?.claim_amount)}</Text>
                            </Text>

                            {/* Decision choice */}
                            <Text style={styles.decisionLabel}>Decision*</Text>
                            <View style={styles.decisionRow}>
                                {['accepted', 'rejected', 'partial'].map((opt) => (
                                    <TouchableOpacity
                                        key={opt}
                                        onPress={() => setDecisionForm({ ...decisionForm, status: opt })}
                                        style={[styles.decisionPill, {
                                            backgroundColor: decisionForm.status === opt ? COLORS.primaryLight : '#f3f4f8',
                                            borderColor: decisionForm.status === opt ? COLORS.primary : '#e2e8f0'
                                        }]}
                                    >
                                        <Text style={{ fontSize: 11, fontWeight: '700', color: decisionForm.status === opt ? COLORS.primary : COLORS.title, textTransform: 'capitalize' }}>
                                            {opt}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* Accepted Amount (partial only) */}
                            {decisionForm.status === 'partial' && (
                                <View style={{ marginTop: 15 }}>
                                    <Text style={styles.decisionLabel}>Accepted Amount (₹)*</Text>
                                    <TextInput
                                        style={styles.decisionTextInput}
                                        keyboardType="numeric"
                                        value={decisionForm.acceptedAmount}
                                        onChangeText={(v) => setDecisionForm({ ...decisionForm, acceptedAmount: v.replace(/[^0-9.]/g, '') })}
                                        placeholder="0.00"
                                    />
                                </View>
                            )}

                            {/* Rejection / Partial Remarks */}
                            {decisionForm.status !== 'accepted' && (
                                <View style={{ marginTop: 15 }}>
                                    <Text style={styles.decisionLabel}>Reason / Remarks*</Text>
                                    <TextInput
                                        style={[styles.decisionTextInput, { height: 70 }]}
                                        multiline
                                        value={decisionForm.rejectionReason}
                                        onChangeText={(v) => setDecisionForm({ ...decisionForm, rejectionReason: v })}
                                        placeholder="Reason for reject / revision..."
                                    />
                                </View>
                            )}

                            <TouchableOpacity
                                onPress={handleClaimHeadDecisionSubmit}
                                disabled={submittingClaimHeadResponse}
                                style={[styles.submitBtn, { marginTop: 20, backgroundColor: submittingClaimHeadResponse ? COLORS.borderColor : COLORS.primary }]}
                            >
                                {submittingClaimHeadResponse ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <Text style={styles.submitBtnText}>Submit Decision</Text>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* Response Success/Error Central Modal */}
            <CustomAlert
                visible={modalVisible}
                isSuccess={modalSuccess}
                message={modalMessage}
                onClose={handleCloseModal}
            />
        </SafeAreaView>
    );
};

// Search trigger components
const TruckSearchInput = ({ value, onChangeText, onSearch, loading }) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={styles.searchContainer}>
            <View style={[styles.inputWrapper, isFocused && styles.inputWrapperFocused]}>
                <Icon name="search" size={18} color={isFocused ? COLORS.primary : COLORS.text} style={styles.searchIcon} />
                <TextInput
                    style={styles.input}
                    placeholder="Enter Truck No"
                    placeholderTextColor={COLORS.label}
                    value={value}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    onChangeText={onChangeText}
                    autoCapitalize="characters"
                />
            </View>
            <TouchableOpacity style={styles.searchBtn} onPress={onSearch} disabled={loading}>
                {loading ? (
                    <ActivityIndicator color={COLORS.white} />
                ) : (
                    <Icon name="arrow-right" size={20} color={COLORS.white} />
                )}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        backgroundColor: COLORS.white,
        elevation: 2,
    },
    backButton: {
        marginRight: 15,
        padding: 5,
    },
    headerTitle: {
        ...FONTS.h4,
        color: COLORS.title,
    },
    roleBadge: {
        marginLeft: 'auto',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    roleBadgeText: {
        fontSize: 9,
        fontWeight: '900',
    },
    scrollContent: {
        padding: 15,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 3,
    },
    label: {
        ...FONTS.fontBold,
        fontSize: 14,
        color: COLORS.title,
        marginBottom: 12,
    },
    selectedInfoGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        padding: 12,
        gap: 12,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    selectedInfoCol: {
        width: '46%',
    },
    selectedInfoLabel: {
        ...FONTS.fontXs,
        color: COLORS.label,
        fontWeight: '700',
        fontSize: 9,
    },
    selectedInfoValue: {
        ...FONTS.fontSm,
        color: COLORS.title,
        fontWeight: '600',
        marginTop: 2,
    },
    statsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    statCard: {
        width: '48%',
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 5,
        elevation: 2,
    },
    statIconContainer: {
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    statLabel: {
        ...FONTS.fontXs,
        color: COLORS.label,
        fontWeight: '700',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    statValue: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 14,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    inputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        paddingHorizontal: 15,
        marginRight: 12,
        height: 50,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    inputWrapperFocused: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.white,
    },
    searchIcon: {
        marginRight: 10,
    },
    input: {
        color: COLORS.title,
        flex: 1,
        ...FONTS.font,
    },
    searchBtn: {
        backgroundColor: COLORS.primary,
        height: 50,
        width: 50,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
    },
    suggestionsList: {
        marginTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    groupedCard: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        padding: 14,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 5,
        elevation: 1,
    },
    groupedHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
        paddingBottom: 10,
        marginBottom: 10,
    },
    groupedHeaderLeft: {
        flexDirection: 'row',
        flex: 1,
        marginRight: 8,
        alignItems: 'center',
    },
    groupedIconCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    groupedContractNo: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 13,
    },
    groupedContractSubtitle: {
        ...FONTS.fontSm,
        color: COLORS.label,
        marginTop: 2,
    },
    groupedBadgesRow: {
        flexDirection: 'row',
        gap: 6,
        alignItems: 'center',
    },
    inlineBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    inlineBadgeText: {
        ...FONTS.fontXs,
        fontWeight: '700',
        fontSize: 9,
        textTransform: 'uppercase',
    },
    groupedFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    groupedTrucksText: {
        ...FONTS.fontSm,
        color: COLORS.label,
        flex: 1,
        marginRight: 10,
    },
    expandToggleBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primaryLight,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    expandToggleText: {
        ...FONTS.fontXs,
        fontWeight: '700',
        color: COLORS.primary,
    },
    actionSelectBtn: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    actionSelectText: {
        ...FONTS.fontXs,
        fontWeight: '700',
        color: COLORS.white,
    },
    expandedTripsContainer: {
        marginTop: 8,
    },
    expandedDivider: {
        height: 1,
        backgroundColor: '#F0F0F0',
        marginBottom: 8,
    },
    tripRowItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F9FAFB',
    },
    tripTruckNo: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 12,
    },
    tripDriverText: {
        ...FONTS.fontSm,
        color: COLORS.text,
        marginTop: 2,
    },
    commodityEntryBox: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 12,
        padding: 12,
        marginBottom: 14,
    },
    checkbox: {
        height: 18,
        width: 18,
        borderRadius: 4,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    inlineStatsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: COLORS.white,
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
    },
    inlineCol: {
        flex: 1,
    },
    inlineLabel: {
        fontSize: 8,
        fontWeight: '700',
        color: COLORS.label,
        textTransform: 'uppercase',
    },
    inlineValue: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.title,
        marginTop: 2,
    },
    formInputReceived: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 46,
        color: COLORS.title,
        ...FONTS.font,
        fontWeight: '600',
    },
    shortfallEstBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: '#FEF2F2',
        padding: 8,
        borderRadius: 6,
        marginTop: 4,
    },
    datePickerTrigger: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 48,
        marginTop: 4,
    },
    summaryReadBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 44,
    },
    summaryReadLabel: {
        ...FONTS.font,
        color: COLORS.title,
        fontWeight: '600',
        fontSize: 12,
    },
    summaryReadValue: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 13,
    },
    remarksInput: {
        backgroundColor: '#F9FAFB',
        borderRadius: 8,
        padding: 12,
        ...FONTS.font,
        color: COLORS.title,
        textAlignVertical: 'top',
        borderWidth: 1,
        borderColor: '#EEE',
    },
    submitBtn: {
        flexDirection: 'row',
        height: 50,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },
    submitBtnText: {
        ...FONTS.fontBold,
        color: COLORS.white,
        fontSize: 14,
    },
    postDetailHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    statusTag: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    statusTagText: {
        fontSize: 9,
        fontWeight: '850',
    },
    liabilityBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderRadius: 10,
        height: 46,
        gap: 8,
    },
    liabilityBtnText: {
        fontSize: 12,
        fontWeight: '700',
    },
    fileItemBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
    },
    filePickBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.primary,
        borderRadius: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        gap: 4,
    },
    addHeadBtn: {
        backgroundColor: COLORS.primaryLight,
        borderRadius: 6,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    addHeadBtnText: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.primary,
    },
    claimHeadDraftCard: {
        backgroundColor: '#F9FAFB',
        borderColor: COLORS.borderColor,
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    draftInputBox: {
        gap: 4,
    },
    draftInputLabel: {
        fontSize: 10,
        fontWeight: '600',
        color: COLORS.label,
    },
    draftInput: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        fontSize: 12,
        color: COLORS.title,
    },
    reportRowLink: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 10,
        borderRadius: 8,
        backgroundColor: '#F8F9FA',
        borderWidth: 1,
        borderColor: COLORS.borderColor,
    },
    viewUrlBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: COLORS.primaryLight,
        borderRadius: 6,
    },
    viewUrlBtnText: {
        fontSize: 10,
        color: COLORS.primary,
        fontWeight: '700',
    },
    claimHeadCard: {
        backgroundColor: COLORS.white,
        borderColor: COLORS.borderColor,
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    settledDecisionBox: {
        backgroundColor: '#F9FAFB',
        padding: 8,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
    },
    decisionTriggerBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primary,
        borderRadius: 6,
        paddingVertical: 6,
        gap: 4,
        marginTop: 6,
    },
    decisionTriggerBtnText: {
        fontSize: 10,
        color: COLORS.white,
        fontWeight: '700',
    },
    detailsModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    decisionModalContent: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        width: '90%',
        maxHeight: '80%',
        overflow: 'hidden',
    },
    decisionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    decisionHeaderTitle: {
        ...FONTS.fontBold,
        fontSize: 14,
        color: COLORS.title,
    },
    decisionLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.label,
        marginBottom: 6,
    },
    decisionRow: {
        flexDirection: 'row',
        gap: 8,
    },
    decisionPill: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: 38,
        borderRadius: 8,
        borderWidth: 1,
    },
    decisionTextInput: {
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 8,
        paddingHorizontal: 12,
        fontSize: 12,
        color: COLORS.title,
        height: 42,
    },
    /* Stepper Progress bar styles */
    stepperContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 12,
        marginHorizontal: 15,
        marginTop: 15,
        marginBottom: 5,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
    },
    stepNode: {
        alignItems: 'center',
        width: 60,
    },
    stepCircle: {
        height: 24,
        width: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#cbd5e1',
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    stepNumber: {
        fontSize: 10,
        fontWeight: '700',
        color: '#64748b',
    },
    stepTitle: {
        fontSize: 9,
        color: '#64748b',
        textAlign: 'center',
    },
    stepConnector: {
        height: 2,
        flex: 1,
        backgroundColor: '#cbd5e1',
        alignSelf: 'center',
        marginBottom: 14,
        marginHorizontal: -10,
    },
    summaryGridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 8,
        marginTop: 5,
    },
    summaryGridCard: {
        width: '48%',
        backgroundColor: '#F9FAFB',
        borderRadius: 8,
        padding: 10,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    summaryGridLabel: {
        fontSize: 8,
        fontWeight: '700',
        color: COLORS.label,
        marginBottom: 2,
    },
    summaryGridValue: {
        fontSize: 11,
        fontWeight: '750',
        color: COLORS.title,
    },
    stageBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
    },
    stageBadgeText: {
        fontSize: 9,
        fontWeight: '800',
    },
    statusBadgeClaim: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
    },
    statusBadgeClaimText: {
        fontSize: 9,
        fontWeight: '800',
    },
    deadlineCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#EEE',
        borderRadius: 8,
        padding: 10,
    },
    deadlineLabel: {
        fontSize: 8,
        fontWeight: '700',
        color: COLORS.label,
    },
    deadlineValue: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.title,
        marginTop: 2,
    },
    liabilityBanner: {
        borderWidth: 1,
        borderRadius: 8,
        padding: 12,
        marginTop: 15,
    },
    liabilityBannerTitle: {
        fontSize: 12,
        fontWeight: '700',
    },
    liabilityBannerText: {
        fontSize: 11,
        color: '#4B5563',
        marginTop: 2,
        lineHeight: 15,
    },
    remarksDisplayCard: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#EEE',
        borderRadius: 8,
        padding: 12,
        marginTop: 15,
    },
    remarksDisplayTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.title,
        marginBottom: 4,
    },
    remarksDisplayText: {
        fontSize: 11,
        color: COLORS.text,
        lineHeight: 15,
    },
    commodityDetailCard: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#EEE',
        borderRadius: 8,
        padding: 10,
        marginBottom: 10,
    },
    commodityDetailTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.title,
        marginBottom: 6,
    },
    commodityDetailGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 6,
    },
    commodityDetailCol: {
        width: '48%',
    },
    commodityDetailLabel: {
        fontSize: 8,
        fontWeight: '700',
        color: COLORS.label,
    },
    commodityDetailValue: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.title,
        marginTop: 1,
    },
    fileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: 8,
        padding: 10,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
    },
    fileIconWrapper: {
        height: 36,
        width: 36,
        borderRadius: 8,
        backgroundColor: COLORS.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    noFileCard: {
        backgroundColor: COLORS.white,
        borderRadius: 8,
        padding: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderStyle: 'dashed',
        marginBottom: 8,
    },
    viewFileBtn: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        backgroundColor: COLORS.primaryLight,
        borderRadius: 6,
    },
    docActionLink: {
        fontSize: 10,
        color: COLORS.primary,
        fontWeight: '700',
    },
    inlineDocBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    inlineDocBtnText: {
        fontSize: 10,
        fontWeight: '600',
    },
    supportingDocBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: '#eef0fb',
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 4,
        marginTop: 6,
        marginBottom: 8,
    },
    supportingDocBtnText: {
        fontSize: 10,
        color: '#556ee6',
        fontWeight: '600',
    },
    claimResponseTimeBox: {
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#eef2f7',
        borderRadius: 6,
        padding: 10,
        marginTop: 6,
    },
});

export default PostUnloadingDetails;
