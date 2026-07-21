import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, Modal, ActivityIndicator, Platform, Alert, Dimensions, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Icon from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ImagePicker from 'react-native-image-crop-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import {
    searchLoadingRecordsRequest,
    addRejectedConsignmentRequest,
    fetchRejectedConsignmentsRequest,
    submitRejectConsignmentSellerResponseRequest,
    submitRejectConsignmentBuyerRevisionRequest,
    resetUnloadingState,
    setSelectedLoadingRecord,
    createContractUnloadingRequest,
    clearSuccessAndError
} from '../../store/slices/LoadingAndUnloading/Unloading/unloadingSlice';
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

const fmtAmount = v => {
    if (v === null || v === undefined || v === '') return '—';
    return `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// State Machine Mapper (Mirroring Web)
const getRejectionState = (rej) => {
    if (rej.surveyor_witness_sent === "yes")   return "surveyor_sent";
    if (rej.redeliver_the_consignment === "yes") return "redelivered";
    if (rej.pay_the_settlement_amount === "yes") return "settlement_paid";
    if (rej.pay_settlement_if_revised === "yes") {
        return rej.buyer_revision_response === "pending" ? "revision_submitted" : "pay_if_revised";
    }
    return "pending";
};

const REJECT_STATE = {
    pending:            { label: "Awaiting Seller Response",    color: "#FFB020", bg: "#FFF7E6" },
    surveyor_sent:      { label: "Surveyor / Witness Sent",     color: "#50a5f1", bg: "#eef6ff" },
    redelivered:        { label: "Redelivery Agreed",           color: COLORS.success, bg: "#E6F7ED" },
    settlement_paid:    { label: "Settlement Agreed",           color: COLORS.success, bg: "#E6F7ED" },
    pay_if_revised:     { label: "Revised Amount Requested",    color: '#7b5ea7', bg: '#f3efff' },
    revision_submitted: { label: "Revised Amount Submitted",    color: COLORS.primary, bg: '#EEF2FF' },
};

const RejectConsignments = ({ navigation, route }) => {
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
        rejections = [],
        loadingRejections,
        submittingSellerRejectionResponse,
        submittingBuyerRejectionRevision,
    } = useSelector((state) => state.unloading);

    const { contractLoadings = [] } = useSelector((state) => state.loadingAndUnloading);

    // --- Search & Selection Suggestions ---
    const [truckNumber, setTruckNumber] = useState(contract?.contractLoading?.truck_no || '');
    const [showSuggestions, setShowSuggestions] = useState(true);
    const [expandedContracts, setExpandedContracts] = useState({});
    const [hasSearched, setHasSearched] = useState(false);

    // --- User Roles state ---
    const [myRole, setMyRole] = useState('buyer'); // 'buyer' or 'seller'
    const [roleLoading, setRoleLoading] = useState(false);

    // --- Document Viewer state ---
    const [docViewLoading, setDocViewLoading] = useState({});

    // --- Global UI Response Modal ---
    const [modalVisible, setModalVisible] = useState(false);
    const [modalSuccess, setModalSuccess] = useState(false);
    const [modalMessage, setModalMessage] = useState('');

    // --- Create Rejection Form state ---
    const [showAddForm, setShowAddForm] = useState(false);
    const [rejectionForm, setRejectionForm] = useState({
        reason: '',
        settlementAmount: '',
        remarks: ''
    });
    const [rejectionDate, setRejectionDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    const [videoFile, setVideoFile] = useState(null);
    const [qualityFile, setQualityFile] = useState(null);
    const [settlementFile, setSettlementFile] = useState(null);

    // --- Buyer Rejection Settlement Revision Draft state ---
    const [buyerRevisionDrafts, setBuyerRevisionDrafts] = useState({}); // { rejectionId: { revised_settlement_amount: '', revisedFile: null } }

    // --- Rejection Logs Search ---
    const [rejectionSearch, setRejectionSearch] = useState('');

    const unloadingId = useMemo(() => {
        const record = contract || selectedLoadingRecord;
        if (!record) return null;
        return record.contract_unloading_id || record.contractUnloading?.id || record.contractUnloadingId || null;
    }, [contract, selectedLoadingRecord]);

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

    // Prefill states on record selection
    const prefillRejectionsData = (record) => {
        setRejectionForm({ reason: '', settlementAmount: '', remarks: '' });
        setRejectionDate(new Date());
        setVideoFile(null);
        setQualityFile(null);
        setSettlementFile(null);
        setShowAddForm(false);
        setBuyerRevisionDrafts({});
    };

    // Initial mount useEffect for routing parameters
    useEffect(() => {
        if (contract) {
            prefillRejectionsData(contract);
            fetchRoleForContract(contract.contract_id);
            if (contract.truck_no) {
                setTruckNumber(contract.truck_no);
                setShowSuggestions(false);
            }
        }
    }, [contract]);

    // Fetch rejections from API if record has unloading ID
    useEffect(() => {
        if (unloadingId) {
            dispatch(fetchRejectedConsignmentsRequest(unloadingId));
            const record = contract || selectedLoadingRecord;
            if (record?.contract_id) {
                fetchRoleForContract(record.contract_id);
            }
        }
    }, [unloadingId]);

    // Handle Redux Response states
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
        const record = contract || selectedLoadingRecord;
        const uId = unloadingId || record?.contract_unloading_id || record?.contractUnloading?.id || record?.contractUnloadingId;
        
        if (modalSuccess) {
            setShowAddForm(false);
            setRejectionForm({ reason: '', settlementAmount: '', remarks: '' });
            setRejectionDate(new Date());
            setVideoFile(null);
            setQualityFile(null);
            setSettlementFile(null);
        }
        
        dispatch(clearSuccessAndError());

        if (uId) {
            dispatch(fetchRejectedConsignmentsRequest(uId));
        }
    };

    // Suggestions Filter
    const displayedSuggestions = useMemo(() => {
        const query = truckNumber.trim().toLowerCase();
        if (hasSearched && searchResults) {
            return searchResults;
        }
        if (!query) return contractLoadings;
        return contractLoadings.filter(rec =>
            (rec.truck_no || '').toLowerCase().includes(query) ||
            (rec.contract_number || rec.contract_no || '').toLowerCase().includes(query)
        );
    }, [contractLoadings, searchResults, truckNumber, hasSearched]);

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

    // --- Filtered Rejections (search within loaded rejection logs) ---
    const filteredRejections = useMemo(() => {
        const q = rejectionSearch.toLowerCase().trim();
        if (!q) return rejections;
        return rejections.filter(rej => {
            const stateLabel = (REJECT_STATE[getRejectionState(rej)]?.label || '').toLowerCase();
            return (
                (rej.reason_for_rejection || '').toLowerCase().includes(q) ||
                (rej.remarks || '').toLowerCase().includes(q) ||
                stateLabel.includes(q)
            );
        });
    }, [rejections, rejectionSearch]);

    // --- Stats for the search/selection panel ---
    const stats = useMemo(() => {
        const uniqueTrucks = new Set(contractLoadings.map(r => r.truck_no).filter(Boolean));
        return {
            totalLoadings: contractLoadings.length,
            uniqueTrucks: uniqueTrucks.size,
        };
    }, [contractLoadings]);

    const handleSearch = () => {
        if (!truckNumber.trim()) return;
        dispatch(searchLoadingRecordsRequest({ truck_no: truckNumber }));
        setShowSuggestions(true);
        setHasSearched(true);
    };

    const handleSelectRecord = async (record) => {
        dispatch(setSelectedLoadingRecord(record));
        setTruckNumber(record.truck_no);
        setShowSuggestions(false);
        prefillRejectionsData(record);
        await fetchRoleForContract(record.contract_id);
    };

    // Document Preview Link Handler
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

    // Picker helper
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
                    name: result.filename || `image_${Date.now()}.${result.mime.split('/')[1] || 'jpg'}`,
                    size: result.size,
                    base64: result.data
                });
            }
        } catch (err) {
            console.log("File pick cancelled or failed:", err);
        }
    };

    // --- Submissions ---

    // Create Rejection Submission
    const handleAddRejectionSubmit = () => {
        const record = contract || selectedLoadingRecord;
        if (!record) return;

        if (!rejectionForm.reason.trim()) {
            Alert.alert("Required", "Please specify a reason for rejection.");
            return;
        }

        const payloadData = {
            reason_for_rejection: rejectionForm.reason.trim(),
            remarks: rejectionForm.remarks.trim(),
            settlement_amount_for_non_delivery: parseFloat(rejectionForm.settlementAmount) || null,
            rejection_date: format(rejectionDate, "yyyy-MM-dd'T'HH:mm:ss"),
            videoFile,
            qualityFile,
            settlementFile
        };

        if (unloadingId) {
            dispatch(addRejectedConsignmentRequest({
                id: unloadingId,
                contractId: record.contract_id,
                data: payloadData
            }));
        } else {
            // Unloading record needs creation first
            dispatch(createContractUnloadingRequest({
                contract_loading_id: record.id,
                contract_number: record.contract_number || record.contract_no,
                contract_id: record.contract_id,
                invoice_id: record.invoice_id,
                expected_arrival_date: new Date().toISOString(),
                actual_arrival_date: new Date().toISOString(),
                destination_location: "Warehouse",
                unloading_status: "rejected"
            }));
            // Dispatch in queue
            dispatch(addRejectedConsignmentRequest({
                id: record.id,
                contractId: record.contract_id,
                data: payloadData
            }));
        }
        setShowAddForm(false);
    };

    // Submit Response (Seller Decisions)
    const handleSellerDecision = (rejectionId, decision) => {
        if (!unloadingId) return;

        const labels = {
            surveyor_witness: "Send Surveyor / Witness",
            redeliver: "Agree to Redeliver",
            pay_settlement: "Pay Settlement Amount",
            pay_if_revised: "Pay if Amount is Revised",
        };

        Alert.alert(
            "Confirm Action",
            `Do you want to send response: "${labels[decision]}"?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Confirm",
                    onPress: () => {
                        dispatch(submitRejectConsignmentSellerResponseRequest({
                            id: unloadingId,
                            rejectionId,
                            responseData: { response: decision }
                        }));
                    }
                }
            ]
        );
    };

    // Submit Buyer Revision (Settlement Amount)
    const handleBuyerRevisionSubmit = (rejectionId) => {
        if (!unloadingId) return;
        const draft = buyerRevisionDrafts[rejectionId];

        if (!draft?.revised_settlement_amount || parseFloat(draft.revised_settlement_amount) <= 0) {
            Alert.alert("Required", "Specify a positive revised settlement amount.");
            return;
        }

        dispatch(submitRejectConsignmentBuyerRevisionRequest({
            id: unloadingId,
            rejectionId,
            contractId: selectedLoadingRecord?.contract_id || contract?.contract_id,
            data: {
                revised_settlement_amount: parseFloat(draft.revised_settlement_amount),
                revisedFile: draft.revisedFile
            }
        }));

        setBuyerRevisionDrafts(prev => {
            const copied = { ...prev };
            delete copied[rejectionId];
            return copied;
        });
    };

    const updateRevisionDraft = (rejectionId, key, value) => {
        setBuyerRevisionDrafts(prev => ({
            ...prev,
            [rejectionId]: {
                ...(prev[rejectionId] || {}),
                [key]: value
            }
        }));
    };

    const onRejectionDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setRejectionDate(selectedDate);
        }
    };

    // --- Sub-Renders ---

    // Stats Widget
    const renderStats = () => (
        <View style={styles.statsRow}>
            <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: '#FFF0F0' }]}>
                    <Icon name="slash" size={15} color={COLORS.danger} />
                </View>
                <Text style={styles.statLabel}>TOTAL TRIPS</Text>
                <Text style={styles.statValue}>{stats.totalLoadings}</Text>
            </View>
            <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: '#EEF2FF' }]}>
                    <Icon name="navigation" size={15} color={COLORS.primary} />
                </View>
                <Text style={styles.statLabel}>UNIQUE VEHICLES</Text>
                <Text style={styles.statValue}>{stats.uniqueTrucks}</Text>
            </View>
        </View>
    );

    // Selected record details summary
    const renderSelectedRecordInfo = () => {
        const record = contract || selectedLoadingRecord;
        if (!record) return null;

        const firstLetter = (record.truck_no || 'T').charAt(0).toUpperCase();

        return (
            <View style={styles.card}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                    {/* Left: Avatar & Info */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, minWidth: 150 }}>
                        <View style={{
                            width: 40,
                            height: 40,
                            borderRadius: 20,
                            backgroundColor: COLORS.danger,
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: 10
                        }}>
                            <Text style={{ ...FONTS.fontBold, color: COLORS.white, fontSize: 16 }}>{firstLetter}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 15 }}>{record.truck_no}</Text>
                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginTop: 1 }}>{record.contract_number || record.contract_no || '—'}</Text>
                        </View>
                    </View>

                    {/* Right: Actions */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        {!roleLoading && (
                            <View style={[styles.inlineBadge, { backgroundColor: myRole === 'seller' ? '#FFF7E6' : '#EEF2FF', paddingVertical: 4, paddingHorizontal: 8 }]}>
                                <Text style={{ fontSize: 9, fontWeight: '700', color: myRole === 'seller' ? '#FFB020' : COLORS.primary, textTransform: 'capitalize' }}>
                                    {myRole}
                                </Text>
                            </View>
                        )}
                        {myRole === 'buyer' && !showAddForm && (
                            <TouchableOpacity 
                                activeOpacity={0.8}
                                onPress={() => setShowAddForm(true)}
                                style={[styles.outlineBtn, { borderColor: COLORS.danger }]}
                            >
                                <Icon name="plus" size={11} color={COLORS.danger} style={{ marginRight: 3 }} />
                                <Text style={{ fontSize: 10, fontWeight: '700', color: COLORS.danger }}>Add Rejection</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </View>
        );
    };

    // Form Picker Row Helper
    const renderFilePickerItem = (title, fileState, setter) => (
        <View style={styles.filePickerRow}>
            <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={{ ...FONTS.fontBold, fontSize: 11, color: COLORS.title }}>{title}</Text>
                {fileState ? (
                    <Text style={{ ...FONTS.fontXs, color: COLORS.success, marginTop: 2 }} numberOfLines={1}>
                        ✓ {fileState.name}
                    </Text>
                ) : null}
            </View>
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handlePickFile(setter)}
                style={styles.browseBtn}
            >
                <Icon name="file" size={11} color="#64748B" style={{ marginRight: 4 }} />
                <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '700' }}>Browse</Text>
            </TouchableOpacity>
        </View>
    );

    // Create rejection form (Buyer only)
    const renderRejectionCreateForm = () => {
        if (!showAddForm) return null;

        return (
            <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15, gap: 6 }}>
                    <Icon name="file-plus" size={16} color={COLORS.danger} />
                    <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>New Rejection</Text>
                </View>

                <View style={{ gap: 12 }}>
                    <View style={styles.formInputGroup}>
                        <Text style={styles.formInputLabel}>Reason for Rejection*</Text>
                        <TextInput
                            style={[styles.formInput, { height: 70, textAlignVertical: 'top' }]}
                            placeholder="Enter detailed reason..."
                            multiline
                            value={rejectionForm.reason || ''}
                            onChangeText={(text) => setRejectionForm({ ...rejectionForm, reason: text })}
                        />
                    </View>

                    <View style={styles.formInputGroup}>
                        <Text style={styles.formInputLabel}>Settlement Amount (₹)</Text>
                        <TextInput
                            style={styles.formInput}
                            placeholder="0.00"
                            keyboardType="numeric"
                            value={rejectionForm.settlementAmount || ''}
                            onChangeText={(text) => setRejectionForm({ ...rejectionForm, settlementAmount: text.replace(/[^0-9.]/g, '') })}
                        />
                    </View>

                    <View style={styles.formInputGroup}>
                        <Text style={styles.formInputLabel}>Rejection Date</Text>
                        <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.datePickerTrigger}>
                            <Text style={{ ...FONTS.fontSm, color: COLORS.title }}>
                                {format(rejectionDate, 'dd-MM-yyyy')}
                            </Text>
                            <Icon name="calendar" size={16} color={COLORS.label} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.formInputGroup}>
                        <Text style={styles.formInputLabel}>Remarks</Text>
                        <TextInput
                            style={styles.formInput}
                            placeholder="Optional"
                            value={rejectionForm.remarks || ''}
                            onChangeText={(text) => setRejectionForm({ ...rejectionForm, remarks: text })}
                        />
                    </View>

                    {/* Files upload */}
                    <Text style={[styles.label, { fontSize: 13, borderTopWidth: 1, borderTopColor: COLORS.borderColor, paddingTop: 15 }]}>
                        Evidence Attachments
                    </Text>
                    {renderFilePickerItem("Sampling Video", videoFile, setVideoFile)}
                    {renderFilePickerItem("Quality Report", qualityFile, setQualityFile)}
                    {renderFilePickerItem("Settlement Calculation", settlementFile, setSettlementFile)}

                    {/* Action buttons */}
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 15 }}>
                        <TouchableOpacity
                            onPress={() => setShowAddForm(false)}
                            style={[styles.actionBtn, { backgroundColor: '#F3F4F6', borderColor: '#E5E7EB' }]}
                        >
                            <Text style={{ color: COLORS.title, fontWeight: '750', fontSize: 12 }}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={handleAddRejectionSubmit}
                            disabled={submitLoading}
                            style={[styles.actionBtn, { backgroundColor: COLORS.danger, borderColor: COLORS.danger, flexDirection: 'row', gap: 6 }]}
                        >
                            {submitLoading ? (
                                <ActivityIndicator size="small" color={COLORS.white} />
                            ) : (
                                <>
                                    <Icon name="send" size={12} color={COLORS.white} />
                                    <Text style={{ color: COLORS.white, fontWeight: '750', fontSize: 12 }}>Submit Rejection</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    // List of active rejections
    const renderRejectionsHistory = () => {
        if (!unloadingId || showAddForm) return null;

        return (
            <View style={{ gap: 14 }}>
                <View style={{ marginBottom: 2 }}>
                    <Text style={styles.label}>Consignment Rejection Logs</Text>
                </View>
                {/* Search bar — same style as AllLoading */}
                {!loadingRejections && rejections.length > 0 && (
                    <View>
                        <View style={styles.searchBox}>
                            <Icon name="search" size={18} color={'#9ca3af'} />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search by reason, status, remarks..."
                                placeholderTextColor={'#9ca3af'}
                                value={rejectionSearch}
                                onChangeText={setRejectionSearch}
                            />
                            {rejectionSearch.length > 0 && (
                                <TouchableOpacity onPress={() => setRejectionSearch('')}>
                                    <Icon name="x" size={18} color={'#9ca3af'} />
                                </TouchableOpacity>
                            )}
                        </View>
                        <Text style={{ ...FONTS.fontXs, color: '#9ca3af', fontWeight: '600', marginTop: 6, paddingHorizontal: 4 }}>
                            {filteredRejections.length} of {rejections.length} rejection{rejections.length !== 1 ? 's' : ''}
                        </Text>
                    </View>
                )}

                {loadingRejections ? (
                    <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                        <ActivityIndicator size="small" color={COLORS.primary} />
                    </View>
                ) : rejections.length === 0 ? (
                    <View style={styles.emptySearchBox}>
                        <Ionicons name="ban-outline" size={32} color="#9CA3AF" style={{ marginBottom: 10 }} />
                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>No Rejections Yet</Text>
                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.6, marginTop: 4, textAlign: 'center' }}>
                            {myRole === 'buyer'
                                ? "Use the 'Add Rejection' button above to record a rejection."
                                : 'No rejection records have been raised by the buyer for this consignment.'}
                        </Text>
                    </View>
                ) : filteredRejections.length === 0 ? (
                    <View style={styles.emptySearchBox}>
                        <Icon name="search" size={28} color={COLORS.primary} style={{ opacity: 0.35, marginBottom: 10 }} />
                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>No Matching Results</Text>
                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.6, marginTop: 4, textAlign: 'center' }}>
                            Try a different keyword — reason, status, or remarks.
                        </Text>
                        <TouchableOpacity onPress={() => setRejectionSearch('')} style={{ marginTop: 12, paddingHorizontal: 16, paddingVertical: 7, backgroundColor: COLORS.primaryLight, borderRadius: 8 }}>
                            <Text style={{ ...FONTS.fontXs, color: COLORS.primary, fontWeight: '700' }}>Clear Search</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    filteredRejections.map((rej, idx) => {
                        const stateKey = getRejectionState(rej);
                        const stateCfg = REJECT_STATE[stateKey] || { label: "Pending Response", color: COLORS.label, bg: '#F9FAFB' };

                        const isPending = stateKey === 'pending';
                        const isPayIfRevised = stateKey === 'pay_if_revised';
                        const isRevisionSubmitted = stateKey === 'revision_submitted';

                        const sampleVideo = rej.sampling_video;
                        const qualityRep = rej.quality_report;
                        const calcSheet = rej.settlement_calculation;

                        // Revision Draft info
                        const draft = buyerRevisionDrafts[rej.id] || { revised_settlement_amount: '', revisedFile: null };

                        return (
                            <View key={rej.id || idx} style={styles.card}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                    <View style={{ flex: 1, marginRight: 10 }}>
                                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>
                                            Rejection #{idx + 1}: {rej.reason_for_rejection}
                                        </Text>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginTop: 2 }}>
                                            Date: {fmtDate(rej.rejection_date || rej.created_at)}
                                        </Text>
                                    </View>

                                    <View style={[styles.statusTag, { backgroundColor: stateCfg.bg }]}>
                                        <Text style={{ fontSize: 9, fontWeight: '800', color: stateCfg.color, textTransform: 'uppercase' }}>
                                            {stateCfg.label}
                                        </Text>
                                    </View>
                                </View>

                                {/* Specifications */}
                                <View style={styles.selectedInfoGrid}>
                                    <View style={styles.selectedInfoCol}>
                                        <Text style={styles.selectedInfoLabel}>SETTLEMENT CLAIM</Text>
                                        <Text style={styles.selectedInfoValue}>{fmtAmount(rej.settlement_amount_for_non_delivery)}</Text>
                                    </View>
                                    {rej.revised_settlement_amount && (
                                        <View style={styles.selectedInfoCol}>
                                            <Text style={styles.selectedInfoLabel}>REVISED SETTLEMENT</Text>
                                            <Text style={[styles.selectedInfoValue, { color: '#7b5ea7' }]}>{fmtAmount(rej.revised_settlement_amount)}</Text>
                                        </View>
                                    )}
                                    <View style={[styles.selectedInfoCol, { width: '100%' }]}>
                                        <Text style={styles.selectedInfoLabel}>REMARKS</Text>
                                        <Text style={[styles.selectedInfoValue, { fontWeight: '400' }]}>{rej.remarks || 'No comments specified.'}</Text>
                                    </View>
                                </View>

                                {/* Documents attachment list */}
                                {(sampleVideo || qualityRep || calcSheet) && (
                                    <View style={{ gap: 8, marginTop: 12, borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 10 }}>
                                        <Text style={{ ...FONTS.fontBold, fontSize: 11, color: COLORS.label }}>Rejection Documents:</Text>
                                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                                            {sampleVideo && (
                                                <TouchableOpacity
                                                    onPress={() => handleDocumentView(sampleVideo)}
                                                    disabled={!!docViewLoading[`view:${sampleVideo}`]}
                                                    style={styles.attachmentBadge}
                                                >
                                                    <Icon name="video" size={10} color={COLORS.primary} />
                                                    <Text style={styles.attachmentBadgeText}>
                                                        {docViewLoading[`view:${sampleVideo}`] ? 'Loading...' : 'Video Proof'}
                                                    </Text>
                                                </TouchableOpacity>
                                            )}

                                            {qualityRep && (
                                                <TouchableOpacity
                                                    onPress={() => handleDocumentView(qualityRep)}
                                                    disabled={!!docViewLoading[`view:${qualityRep}`]}
                                                    style={styles.attachmentBadge}
                                                >
                                                    <Icon name="file-text" size={10} color={COLORS.primary} />
                                                    <Text style={styles.attachmentBadgeText}>
                                                        {docViewLoading[`view:${qualityRep}`] ? 'Loading...' : 'Quality Report'}
                                                    </Text>
                                                </TouchableOpacity>
                                            )}

                                            {calcSheet && (
                                                <TouchableOpacity
                                                    onPress={() => handleDocumentView(calcSheet)}
                                                    disabled={!!docViewLoading[`view:${calcSheet}`]}
                                                    style={styles.attachmentBadge}
                                                >
                                                    <Icon name="clipboard" size={10} color={COLORS.primary} />
                                                    <Text style={styles.attachmentBadgeText}>
                                                        {docViewLoading[`view:${calcSheet}`] ? 'Loading...' : 'Settlement Sheet'}
                                                    </Text>
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    </View>
                                )}

                                {/* Seller Action Panel */}
                                {myRole === 'seller' && (isPending || isRevisionSubmitted) && (
                                    <View style={{ marginTop: 15, borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 12 }}>
                                        <Text style={{ ...FONTS.fontBold, fontSize: 11, color: COLORS.title, marginBottom: 8 }}>
                                            Respond to Rejection Action Required:
                                        </Text>

                                        <View style={{ gap: 8 }}>
                                            <TouchableOpacity
                                                onPress={() => handleSellerDecision(rej.id, 'surveyor_witness')}
                                                disabled={submittingSellerRejectionResponse}
                                                style={[styles.decisionActionBtn, { backgroundColor: '#EEF2FF', borderColor: COLORS.primaryLight }]}
                                            >
                                                <Icon name="user-check" size={14} color={COLORS.primary} />
                                                <Text style={{ color: COLORS.primary, fontSize: 11, fontWeight: '700' }}>Send Surveyor / Witness</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                onPress={() => handleSellerDecision(rej.id, 'redeliver')}
                                                disabled={submittingSellerRejectionResponse}
                                                style={[styles.decisionActionBtn, { backgroundColor: '#E6F7ED', borderColor: '#C2F0D5' }]}
                                            >
                                                <Icon name="refresh-cw" size={14} color={COLORS.success} />
                                                <Text style={{ color: COLORS.success, fontSize: 11, fontWeight: '700' }}>Agree to Redeliver</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                onPress={() => handleSellerDecision(rej.id, 'pay_settlement')}
                                                disabled={submittingSellerRejectionResponse}
                                                style={[styles.decisionActionBtn, { backgroundColor: '#FEF2F2', borderColor: '#FEE2E2' }]}
                                            >
                                                <Icon name="dollar-sign" size={14} color={COLORS.danger} />
                                                <Text style={{ color: COLORS.danger, fontSize: 11, fontWeight: '700' }}>Pay Settlement Amount</Text>
                                            </TouchableOpacity>

                                            {isPending && (
                                                <TouchableOpacity
                                                    onPress={() => handleSellerDecision(rej.id, 'pay_if_revised')}
                                                    disabled={submittingSellerRejectionResponse}
                                                    style={[styles.decisionActionBtn, { backgroundColor: '#F3EFFF', borderColor: '#EBE2FF' }]}
                                                >
                                                    <Icon name="edit" size={14} color="#7b5ea7" />
                                                    <Text style={{ color: '#7b5ea7', fontSize: 11, fontWeight: '700' }}>Request Revised Settlement</Text>
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    </View>
                                )}

                                {/* Buyer Revision Panel */}
                                {myRole === 'buyer' && isPayIfRevised && (
                                    <View style={styles.revisionCardPanel}>
                                        <Text style={{ ...FONTS.fontBold, fontSize: 12, color: '#7b5ea7', marginBottom: 8 }}>
                                            Revised Amount Requested by Seller
                                        </Text>

                                        <View style={{ gap: 10 }}>
                                            <View style={styles.formInputGroup}>
                                                <Text style={[styles.formInputLabel, { fontSize: 10 }]}>Revised Settlement Amount (₹)*</Text>
                                                <TextInput
                                                    style={[styles.formInput, { height: 38, fontSize: 12, paddingVertical: 4 }]}
                                                    placeholder="0.00"
                                                    keyboardType="numeric"
                                                    value={draft.revised_settlement_amount || ''}
                                                    onChangeText={(v) => updateRevisionDraft(rej.id, 'revised_settlement_amount', v.replace(/[^0-9.]/g, ''))}
                                                />
                                            </View>

                                            {/* File upload revised calc */}
                                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                                                <Text style={{ fontSize: 10, color: COLORS.text, maxWidth: '60%' }} numberOfLines={1}>
                                                    {draft.revisedFile ? `✓ File: ${draft.revisedFile.name}` : 'No revised sheet attached'}
                                                </Text>
                                                <TouchableOpacity
                                                    onPress={() => handlePickFile((f) => updateRevisionDraft(rej.id, 'revisedFile', f))}
                                                    style={[styles.filePickBtn, { paddingVertical: 4 }]}
                                                >
                                                    <Icon name="file" size={10} color={COLORS.primary} />
                                                    <Text style={{ fontSize: 9, color: COLORS.primary }}>Add Sheet</Text>
                                                </TouchableOpacity>
                                            </View>

                                            <TouchableOpacity
                                                onPress={() => handleBuyerRevisionSubmit(rej.id)}
                                                disabled={submittingBuyerRejectionRevision}
                                                style={styles.submitRevisionBtn}
                                            >
                                                {submittingBuyerRejectionRevision ? (
                                                    <ActivityIndicator size="small" color={COLORS.white} />
                                                ) : (
                                                    <>
                                                        <Text style={{ color: COLORS.white, fontSize: 11, fontWeight: '700' }}>Submit Revised Claim</Text>
                                                        <Icon name="send" size={10} color={COLORS.white} />
                                                    </>
                                                )}
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                )}
                            </View>
                        );
                    })
                )}
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.title} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Reject Consignments</Text>
                {roleLoading && <ActivityIndicator size="small" color={COLORS.primary} style={{ marginLeft: 'auto' }} />}
                {!roleLoading && (
                    <View style={[styles.roleBadge, { backgroundColor: myRole === 'seller' ? '#FFF7E6' : '#EEF2FF' }]}>
                        <Text style={[styles.roleBadgeText, { color: myRole === 'seller' ? '#FFB020' : COLORS.primary }]}>
                            {myRole.toUpperCase()}
                        </Text>
                    </View>
                )}
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* 1. Search (Only if no record selected) */}
                {!selectedLoadingRecord && !contract && (
                    <>
                        {renderStats()}
                        <View style={styles.card}>
                            <Text style={styles.label}>Truck Search</Text>
                            <TruckSearchInput
                                value={truckNumber}
                                onChangeText={(text) => {
                                    setTruckNumber(text);
                                    setShowSuggestions(true);
                                    setHasSearched(false);
                                }}
                                onSearch={handleSearch}
                                loading={searchLoading}
                            />

                            {showSuggestions && hasSearched && !searchLoading && groupedSuggestions.length === 0 && (
                                <View style={styles.emptyResultsWrapper}>
                                    <Icon name="search" size={24} color="#9CA3AF" style={{ marginBottom: 6 }} />
                                    <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 13 }}>No Matching Records Found</Text>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.6, marginTop: 4, textAlign: 'center' }}>
                                        We couldn't find any loadings matching "{truckNumber}".
                                    </Text>
                                    <TouchableOpacity 
                                        activeOpacity={0.8}
                                        onPress={() => {
                                            setTruckNumber('');
                                            setHasSearched(false);
                                        }}
                                        style={styles.clearSearchBtn}
                                    >
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.primary, fontWeight: '750' }}>Show All Loadings</Text>
                                    </TouchableOpacity>
                                </View>
                            )}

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
                                                                {group.trips.length} {group.trips.length === 1 ? 'trip' : 'trips'}
                                                            </Text>
                                                        </View>
                                                    </View>

                                                    <View style={styles.groupedBadgesRow}>
                                                        <View style={[styles.inlineBadge, { backgroundColor: '#FFF0F0' }]}>
                                                            <Text style={[styles.inlineBadgeText, { color: COLORS.danger }]}>{group.trips.length} Trips</Text>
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

                                                {/* Expanded trips */}
                                                {isExpanded && group.trips.length > 1 && (
                                                    <View style={styles.expandedTripsContainer}>
                                                        <View style={styles.expandedDivider} />
                                                        {group.trips.map((trip, tripIdx) => (
                                                            <View key={tripIdx} style={styles.tripRowItem}>
                                                                <View style={{ flex: 1, marginRight: 8 }}>
                                                                    <Text style={styles.tripTruckNo}>Trip #{tripIdx + 1}: {trip.truck_no}</Text>
                                                                    <Text style={styles.tripDriverText} numberOfLines={1}>
                                                                        {trip.driver_name || 'No Name'}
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

                {/* 2. Selection Details */}
                {(selectedLoadingRecord || contract) && (
                    <>
                        {renderSelectedRecordInfo()}
                        {renderRejectionCreateForm()}
                        {renderRejectionsHistory()}
                    </>
                )}
            </ScrollView>

            {/* Datepicker */}
            {showDatePicker && (
                <DateTimePicker
                    value={rejectionDate}
                    mode="date"
                    display="default"
                    onChange={onRejectionDateChange}
                />
            )}

            {/* Success/Error Dialog */}
            <CustomAlert
                visible={modalVisible}
                isSuccess={modalSuccess}
                message={modalMessage}
                onClose={handleCloseModal}
            />
        </SafeAreaView>
    );
};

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
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        paddingHorizontal: 15,
        height: 48,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.02,
        shadowRadius: 3,
        elevation: 1,
    },
    searchInput: {
        ...FONTS.font,
        color: COLORS.title,
        flex: 1,
        marginLeft: 10,
        height: '100%',
    },
    emptySearchBox: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
        backgroundColor: COLORS.white,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        paddingHorizontal: 24,
        marginBottom: 8,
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
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    statCard: {
        width: '48%',
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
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
        fontSize: 9,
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
    formInputGroup: {
        gap: 4,
    },
    formInputLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.label,
    },
    formInput: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 44,
        color: COLORS.title,
        ...FONTS.font,
    },
    datePickerTrigger: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 44,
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
    actionBtn: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: 44,
        borderRadius: 8,
        borderWidth: 1,
    },
    statusTag: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    createNewBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.danger,
        borderRadius: 6,
        paddingHorizontal: 10,
        paddingVertical: 6,
        gap: 4,
    },
    createNewBtnText: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.white,
    },
    attachmentBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primaryLight,
        borderRadius: 6,
        paddingHorizontal: 10,
        paddingVertical: 5,
        gap: 4,
    },
    attachmentBadgeText: {
        fontSize: 10,
        color: COLORS.primary,
        fontWeight: '700',
    },
    decisionActionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 40,
        borderWidth: 1,
        borderRadius: 8,
        gap: 6,
    },
    revisionCardPanel: {
        backgroundColor: '#F3EFFF',
        borderColor: '#EBE2FF',
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginTop: 15,
    },
    submitRevisionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#7b5ea7',
        height: 38,
        borderRadius: 8,
        gap: 6,
        marginTop: 8,
    },
    emptyResultsWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 24,
        marginTop: 10,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderStyle: 'dashed',
        borderRadius: 8,
    },
    clearSearchBtn: {
        marginTop: 10,
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: COLORS.primaryLight,
        borderRadius: 6,
    },
    outlineBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 6,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    filePickerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 8,
        padding: 10,
        marginBottom: 10,
    },
    browseBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
});

export default RejectConsignments;
