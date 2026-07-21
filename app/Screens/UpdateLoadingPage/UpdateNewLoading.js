import React, { useState, useEffect } from 'react';
import {
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    StyleSheet,
    Platform,
    Modal,
    FlatList,
    TouchableWithoutFeedback,
    PermissionsAndroid,
    Alert,
    Image,
    ActivityIndicator,
    Dimensions
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from "react-native-vector-icons/Feather";
import { format } from 'date-fns';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { submitLoadingData, resetLoading } from '../../store/slices/LoadingAndUnloading/loadingSlice';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import DateTimePicker from '@react-native-community/datetimepicker';
import axiosInstance from '../../services/api/axiosInstance';
import { uploadFileToR2 } from '../../services/api/uploadApi';
import CustomAlert from '../../components/Modal/CustomAlert';

const { width, height } = Dimensions.get('window');

const UpdateNewLoading = ({ navigation, route }) => {
    const { contract } = route.params || {};
    const dispatch = useDispatch();
    const { success, error } = useSelector((state) => state.loadingAndUnloading);

    // --- Precheck / Mode Selection State ---
    const [hasProformaInvoice, setHasProformaInvoice] = useState(false);
    const [proformaInvoice, setProformaInvoice] = useState(null);
    const [advanceReceived, setAdvanceReceived] = useState(null);
    const [transportChoice, setTransportChoice] = useState(null); // 'with' | 'without' (default null)
    const [checkingTransport, setCheckingTransport] = useState(false);
    const [transportRequest, setTransportRequest] = useState(null);
    const [truckNomination, setTruckNomination] = useState(null);
    const [selectedNominationId, setSelectedNominationId] = useState('');
    const [updatingInvoice, setUpdatingInvoice] = useState(false);

    // --- Balance Report State (Web sync) ---
    const [balanceReport, setBalanceReport] = useState([]);
    const [loadingBalance, setLoadingBalance] = useState(false);

    // --- Loading Form State ---
    const [loadingDate, setLoadingDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [truckNumber, setTruckNumber] = useState('');
    const [driverName, setDriverName] = useState('');
    const [driverMobile, setDriverMobile] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Centralized Response Modal States
    const [responseModalVisible, setResponseModalVisible] = useState(false);
    const [responseModalSuccess, setResponseModalSuccess] = useState(false);
    const [responseModalMessage, setResponseModalMessage] = useState('');

    // Commodities
    const [commodities, setCommodities] = useState([]);
    const [selectedCommodities, setSelectedCommodities] = useState([
        { commodityId: null, quantity: '', unit: '' }
    ]);
    const [showCommodityModal, setShowCommodityModal] = useState(false);
    const [activeCommodityIndex, setActiveCommodityIndex] = useState(null);

    // Documents upload state
    const [documents, setDocuments] = useState([]);

    const documentTypes = [
        "Bilti",
        "Weight Scale Ticket",
        "Quality Report",
        "Mandi NOC",
        "E-way Bill",
        "Insurance",
        "Other Documents"
    ];

    const DOC_FIELD_MAP = {
        "Invoice": { field: "invoice", resourceType: "contract_loading_invoice" },
        "Bilti": { field: "bilti", resourceType: "contract_loading_bilti" },
        "Weight Scale Ticket": { field: "weight_scale_ticket", resourceType: "contract_loading_weight_ticket" },
        "Quality Report": { field: "quality_report", resourceType: "contract_loading_quality_report" },
        "Mandi NOC": { field: "mandi_noc", resourceType: "contract_loading_mandi_noc" },
        "E-way Bill": { field: "e_way_bill", resourceType: "contract_loading_eway_bill" },
        "Insurance": { field: "insurance", resourceType: "contract_loading_insurance" },
        "Other Documents": { field: "other_documents", resourceType: "contract_loading_other_docs" },
    };

    // Initialize on mount
    useEffect(() => {
        if (contract) {
            console.log("[Loading Form] Initializing contract:", contract.id);

            // Check for Proforma Invoice
            const invoicesList = contract.invoices || contract.invoice_details || [];
            const proforma = invoicesList.find(
                inv => inv.type_of_invoice === "Proforma Invoice" || inv.invoice_type === "Proforma Invoice"
            );

            if (proforma) {
                setHasProformaInvoice(true);
                setProformaInvoice(proforma);
                const status = (proforma.status || '').toLowerCase();
                setAdvanceReceived(status === 'paid');
            } else {
                setHasProformaInvoice(false);
                setProformaInvoice(null);
                setAdvanceReceived(true);
            }

            // Bind commodities
            const comms = contract.commodities || contract.commodityDetails || contract.commodity_details || [];
            setCommodities(Array.isArray(comms) ? comms : [comms]);

            // Fetch balance report API (sync with web)
            fetchBalanceReport();
        }
    }, [contract]);

    // Redux success/error handler
    useEffect(() => {
        if (success) {
            setIsSubmitting(false);
            setResponseModalSuccess(true);
            setResponseModalMessage("Loading Details Updated Successfully!");
            setResponseModalVisible(true);
        }
        if (error) {
            setIsSubmitting(false);
            setResponseModalSuccess(false);
            setResponseModalMessage(typeof error === 'string' ? error : (error.message || JSON.stringify(error)));
            setResponseModalVisible(true);
        }
    }, [success, error]);

    const handleCloseResponseModal = () => {
        setResponseModalVisible(false);
        dispatch(resetLoading());
        if (responseModalSuccess) {
            navigation.goBack();
        }
    };

    // --- Fetch Balance Report ---
    const fetchBalanceReport = async () => {
        if (!contract?.id) return;
        setLoadingBalance(true);
        try {
            console.log(`[Balance Report] Fetching API for contract ID: ${contract.id}`);
            const response = await axiosInstance.get(`/contract-loading/balance-report/${contract.id}`);
            if (response.data && response.data.balance_report) {
                setBalanceReport(response.data.balance_report);
            }
        } catch (err) {
            console.error("[Balance Report] Fetch error:", err);
        } finally {
            setLoadingBalance(false);
        }
    };

    // Helper: Match selected commodity with balance report metrics
    const getCommodityBalance = (commodityId) => {
        if (!commodityId || balanceReport.length === 0) return null;
        const commObj = commodities.find(c => c.id === commodityId);
        if (!commObj) return null;

        const categoryId = commObj.commodity_id || commObj.category_id || commObj.commodity_category_id;
        const subcategoryId = commObj.commodity_subcategory_id || commObj.subcategory_id;
        const varietyId = commObj.commodity_variety_id || commObj.variety_id;

        return balanceReport.find(item =>
            parseInt(item.commodity_category_id) === parseInt(categoryId) &&
            parseInt(item.commodity_subcategory_id) === parseInt(subcategoryId) &&
            parseInt(item.commodity_variety_id) === parseInt(varietyId)
        );
    };

    // Calculate maximum allowed quantity limits dynamically
    const getCommodityQuantityError = (commodityId, quantityValue) => {
        if (!commodityId || !quantityValue) return '';
        const commBalance = getCommodityBalance(commodityId);
        if (!commBalance) return '';

        const loadedQty = parseFloat(quantityValue);
        if (isNaN(loadedQty) || loadedQty <= 0) return '';

        const toleranceAmount = parseFloat(commBalance.tolerance_amount || 0);
        const balanceQty = parseFloat(commBalance.balance_quantity || 0);
        const newBalanceQty = balanceQty + toleranceAmount;

        if (loadedQty > newBalanceQty) {
            return `Loaded quantity (${loadedQty}) exceeds balance quantity (${balanceQty.toFixed(3)} + ${toleranceAmount.toFixed(3)}=${newBalanceQty.toFixed(3)} ${commBalance.quantity_unit || 'Metric Ton'}, Max allow ${newBalanceQty.toFixed(3)} ${commBalance.quantity_unit || 'Metric Ton'})`;
        }
        return '';
    };

    // --- Confirm Advance Received Banner ---
    const handleConfirmAdvanceReceived = async () => {
        setUpdatingInvoice(true);
        try {
            await axiosInstance.put(`/invoice/${proformaInvoice.id}`, {
                status: "paid"
            });
            setAdvanceReceived(true);
            Alert.alert("Success", "Proforma Invoice updated as Paid.");
        } catch (err) {
            console.error("Failed to update invoice:", err);
            Alert.alert("Error", "Could not update invoice status.");
        } finally {
            setUpdatingInvoice(false);
        }
    };

    // --- Mode selection logic ---
    const handleTransportChoice = async (choice) => {
        setTransportChoice(choice);

        // Reset states
        setTransportRequest(null);
        setTruckNomination(null);
        setSelectedNominationId('');

        if (choice === 'without' || choice === null) {
            setTruckNumber('');
            setDriverName('');
            setDriverMobile('');
            return;
        }

        // Online mode: verify nominated transporter
        setCheckingTransport(true);
        try {
            const response = await axiosInstance.get(`/transport-request/contract/${contract.id}`);
            const data = response.data;
            if (data.exists && data.requests && data.requests.length > 0) {
                const activeReq = data.requests[0];
                setTransportRequest(activeReq);

                const noms = activeReq.truck_nominations?.filter(n => n.status !== 'CANCELLED') || [];
                if (noms.length > 0) {
                    setTruckNomination(noms[0]);
                    setSelectedNominationId(String(noms[0].id));

                    // Autofill form fields
                    setTruckNumber(noms[0].truck?.truck_number || '');
                    setDriverName(noms[0].driver?.name || '');
                    setDriverMobile(noms[0].driver?.mobile || '');
                }
            } else if (data.exists && data.request) {
                setTransportRequest(data.request);
                if (data.truck_nomination) {
                    setTruckNomination(data.truck_nomination);
                    setSelectedNominationId(String(data.truck_nomination.id));

                    // Autofill form fields
                    setTruckNumber(data.truck_nomination.truck?.truck_number || '');
                    setDriverName(data.truck_nomination.driver?.name || '');
                    setDriverMobile(data.truck_nomination.driver?.mobile || '');
                }
            }
        } catch (err) {
            console.error("Checking transport failed:", err);
            Alert.alert("Network Error", "Could not check transporter request status.");
        } finally {
            setCheckingTransport(false);
        }
    };

    // --- Commodity selection ---
    const handleAddCommodityRow = () => {
        setSelectedCommodities([...selectedCommodities, { commodityId: null, quantity: '', unit: '' }]);
    };

    const handleRemoveCommodityRow = (index) => {
        const list = [...selectedCommodities];
        list.splice(index, 1);
        setSelectedCommodities(list);
    };

    const handleCommodityChange = (index, field, value) => {
        const list = [...selectedCommodities];
        list[index][field] = value;
        setSelectedCommodities(list);
    };

    const openCommodityModal = (index) => {
        setActiveCommodityIndex(index);
        setShowCommodityModal(true);
    };

    const handleCommoditySelect = (commodity) => {
        if (activeCommodityIndex !== null) {
            handleCommodityChange(activeCommodityIndex, 'commodityId', commodity.id);
            const unit = commodity.quantity_unit || commodity.unit || '';
            if (unit) {
                handleCommodityChange(activeCommodityIndex, 'unit', unit);
            }
        }
        setShowCommodityModal(false);
    };

    // --- Document Image Pickers ---
    const requestCameraPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CAMERA,
                    {
                        title: "Camera Permission",
                        message: "App needs access to your camera to capture document images.",
                        buttonPositive: "OK"
                    }
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } catch (err) {
                console.warn(err);
                return false;
            }
        }
        return true;
    };

    const handleUpload = async (docType, method) => {
        const options = {
            mediaType: 'photo',
            quality: 0.8,
            includeBase64: true,
        };

        if (method === 'Camera') {
            const hasPermission = await requestCameraPermission();
            if (!hasPermission) return;

            launchCamera(options, (response) => {
                if (response.didCancel) {
                    console.log('User cancelled camera');
                } else if (response.errorCode) {
                    Alert.alert('Error', response.errorMessage);
                } else if (response.assets && response.assets.length > 0) {
                    const asset = response.assets[0];
                    setDocuments(prev => [...prev.filter(d => d.type !== docType || docType !== 'Invoice'), {
                        type: docType,
                        uri: asset.uri,
                        name: asset.fileName || `${docType}_${Date.now()}.jpg`,
                        size: asset.fileSize,
                        fileType: asset.type,
                        base64: asset.base64,
                    }]);
                }
            });
        } else {
            launchImageLibrary(options, (response) => {
                if (response.didCancel) {
                    console.log('User cancelled image picker');
                } else if (response.errorCode) {
                    Alert.alert('Error', response.errorMessage);
                } else if (response.assets && response.assets.length > 0) {
                    const asset = response.assets[0];
                    setDocuments(prev => [...prev.filter(d => d.type !== docType || docType !== 'Invoice'), {
                        type: docType,
                        uri: asset.uri,
                        name: asset.fileName || `${docType}_${Date.now()}.jpg`,
                        size: asset.fileSize,
                        fileType: asset.type,
                        base64: asset.base64,
                    }]);
                }
            });
        }
    };

    const removeDocument = (index) => {
        const updatedDocs = [...documents];
        updatedDocs.splice(index, 1);
        setDocuments(updatedDocs);
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setShowDatePicker(false);
            setLoadingDate(selectedDate);
        } else {
            setShowDatePicker(false);
        }
    };

    // --- Form Submit ---
    const handleSubmit = async () => {
        // Invoice File is MANDATORY (just like web side)
        const hasInvoiceFile = documents.some(d => d.type === "Invoice");
        if (!hasInvoiceFile) {
            Alert.alert("Invoice Document Required", "Please upload the invoice document image/file using Camera or Gallery.");
            return;
        }

        if (!truckNumber || !driverName || !driverMobile) {
            Alert.alert("Missing Fields", "Please enter Truck Number, Driver Name, and Driver Mobile.");
            return;
        }

        const validCommodities = selectedCommodities.filter(c => c.commodityId && c.quantity && c.unit);
        if (validCommodities.length === 0) {
            Alert.alert("Missing Details", "Please add at least one valid commodity detail.");
            return;
        }

        // Validate quantities do not exceed limits
        for (const item of validCommodities) {
            const errorMsg = getCommodityQuantityError(item.commodityId, item.quantity);
            if (errorMsg) {
                Alert.alert("Validation Error", "One or more commodities exceed the maximum allowed quantity. Please fix the quantities before submitting.");
                return;
            }
        }

        const totalLoadedQuantity = validCommodities.reduce((sum, item) => sum + parseFloat(item.quantity || 0), 0);
        const formattedDate = format(loadingDate, 'yyyy-MM-dd');

        // Construct JSON Payload
        const loadingData = {
            contract_id: contract?.id,
            contract_number: contract?.contract_number || contract?.contract_no,
            date_of_loading: formattedDate,
            truck_no: truckNumber,
            driver_name: driverName,
            driver_mobile_no: driverMobile,
            loaded_quantity: totalLoadedQuantity.toString(),
            loadingCommodityDetails: validCommodities.map(c => {
                const commObj = commodities.find(k => k.id === c.commodityId);
                return {
                    contract_commodity_detail_id: c.commodityId || commObj?.id,
                    commodity_category_id: commObj?.commodity_id || commObj?.category_id || commObj?.commodity_category_id || null,
                    commodity_subcategory_id: commObj?.commodity_subcategory_id || commObj?.subcategory_id || null,
                    commodity_variety_id: commObj?.commodity_variety_id || commObj?.variety_id || null,
                    loaded_quantity: c.quantity,
                    loaded_quantity_unit: c.unit
                };
            }),
        };

        // Attach online transporter data if mode is online
        if (transportChoice === 'with' && truckNomination) {
            loadingData.transport_data = {
                request: {
                    id: transportRequest.id,
                    request_number: transportRequest.request_number,
                    contract_id: transportRequest.contract_id,
                    status: transportRequest.status,
                },
                truck_nomination: {
                    id: truckNomination.id,
                    truck_number: truckNomination.truck?.truck_number,
                    driver_name: truckNomination.driver?.name,
                    driver_mobile: truckNomination.driver?.mobile,
                    driver_license_number: truckNomination.driver?.license_number,
                    transporter_company_id: truckNomination.transporter?.id,
                    transporter_name: truckNomination.transporter?.company_name,
                },
                truck_nomination_id: truckNomination.id
            };
            if (truckNomination.accepted_proposal) {
                loadingData.transport_data.accepted_proposal = {
                    id: truckNomination.accepted_proposal.id,
                    transport_rate: parseFloat(truckNomination.accepted_proposal.transport_rate),
                    rate_unit: truckNomination.accepted_proposal.rate_unit,
                    advance_amount: parseFloat(truckNomination.accepted_proposal.advance_amount),
                };
            }
        }

        setIsSubmitting(true);
        try {
            // Upload each selected file sequentially to Cloudflare R2
            for (const doc of documents) {
                const config = DOC_FIELD_MAP[doc.type];
                if (!config) continue;

                console.log(`[R2 Upload] Uploading ${doc.type} document to ${config.resourceType}...`);
                const fileObj = {
                    uri: doc.uri,
                    name: doc.name,
                    type: doc.fileType || 'image/jpeg',
                    size: doc.size,
                    base64: doc.base64,
                };
                const uploadedKey = await uploadFileToR2(fileObj, config.resourceType, contract?.id);
                if (uploadedKey) {
                    loadingData[config.field] = uploadedKey;
                }
            }

            console.log("Submitting final payload JSON:", JSON.stringify(loadingData, null, 2));
            dispatch(submitLoadingData(loadingData));
        } catch (err) {
            console.error("Submitting loading records failed:", err);
            Alert.alert("Submission Failed", err.message || String(err));
            setIsSubmitting(false);
        }
    };

    // --- Render nominated status screen inline ---
    const renderNominationStatusInline = () => {
        if (transportChoice !== 'with') return null;

        if (checkingTransport) {
            return (
                <View style={{ alignItems: 'center', paddingVertical: 20 }}>
                    <ActivityIndicator size="small" color={COLORS.primary} />
                    <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginTop: 10 }}>Checking transport request...</Text>
                </View>
            );
        }

        if (!transportRequest) {
            return (
                <View style={styles.inlineWarningContainer}>
                    <Feather name="alert-circle" size={20} color={COLORS.danger} />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.warningTitle}>No Transport Request Found</Text>
                        <Text style={styles.warningSub}>Please create a transport request for this contract first.</Text>
                    </View>
                </View>
            );
        }

        if (transportRequest.status !== 'TRUCK_NOMINATED' || !truckNomination) {
            return (
                <View style={styles.inlineWarningContainer}>
                    <Feather name="lock" size={20} color={COLORS.danger} />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.warningTitle}>Pending Nomination</Text>
                        <Text style={styles.warningSub}>Transport request status: {transportRequest.status}. Please wait for a truck nomination.</Text>
                    </View>
                </View>
            );
        }

        // Nomination Verified - Show details grid
        return (
            <View style={styles.nomDetailsCard}>
                <View style={styles.nomHeader}>
                    <Feather name="check-circle" size={15} color={COLORS.success} />
                    <Text style={styles.nomHeaderTitle}>Verified Truck Nomination</Text>
                </View>

                <View style={styles.gridContainer}>
                    <View style={styles.gridRow}>
                        <View style={styles.gridCell}>
                            <View style={styles.cellIconBg}><Feather name="car" size={12} color={COLORS.primary} /></View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.cellLabel}>Truck No.</Text>
                                <Text style={styles.cellValue} numberOfLines={1}>{truckNomination.truck?.truck_number}</Text>
                            </View>
                        </View>
                        <View style={styles.gridCell}>
                            <View style={styles.cellIconBg}><Feather name="user" size={12} color={COLORS.primary} /></View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.cellLabel}>Driver Name</Text>
                                <Text style={styles.cellValue} numberOfLines={1}>{truckNomination.driver?.name}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.gridRow}>
                        <View style={styles.gridCell}>
                            <View style={styles.cellIconBg}><Feather name="phone" size={12} color={COLORS.primary} /></View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.cellLabel}>Mobile</Text>
                                <Text style={styles.cellValue} numberOfLines={1}>{truckNomination.driver?.mobile}</Text>
                            </View>
                        </View>
                        <View style={styles.gridCell}>
                            <View style={styles.cellIconBg}><Feather name="home" size={12} color={COLORS.primary} /></View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.cellLabel}>Transporter</Text>
                                <Text style={styles.cellValue} numberOfLines={1}>{truckNomination.transporter?.company_name}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {truckNomination.accepted_proposal && (
                    <View style={styles.rateContainer}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.rateLabel}>Transport Rate</Text>
                            <Text style={styles.rateValue}>
                                ₹{parseFloat(truckNomination.accepted_proposal.transport_rate).toFixed(2)} / {truckNomination.accepted_proposal.rate_unit}
                            </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text style={styles.rateLabel}>Advance</Text>
                            <Text style={styles.advanceValue}>
                                ₹{parseFloat(truckNomination.accepted_proposal.advance_amount).toLocaleString('en-IN')}
                            </Text>
                        </View>
                    </View>
                )}
            </View>
        );
    };

    // --- Standalone Commodity Info Box Render ---
    const renderCommodityBalanceBox = (commodityId) => {
        const commBalance = getCommodityBalance(commodityId);
        if (!commBalance) return null;

        const completionPercent = commBalance.completion_percent || 0;
        const isNearComplete = completionPercent >= 80 && completionPercent < 100;
        const isComplete = completionPercent >= 100 || commBalance.status === 'within_tolerance';

        const boxBg = isComplete ? '#FFF5F5' : (isNearComplete ? '#FFFDF0' : '#F0FDF4');
        const boxBorder = isComplete ? '#FEB2B2' : (isNearComplete ? '#FDE68A' : '#BBF7D0');
        const textColor = isComplete ? COLORS.danger : (isNearComplete ? '#D97706' : '#10B981');

        return (
            <View style={[styles.commBalanceBox, { backgroundColor: boxBg, borderColor: boxBorder, marginTop: 10 }]}>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', marginBottom: 8 }}>
                    <Feather name="info" size={14} color={textColor} />
                    <Text style={{ ...FONTS.fontXs, color: textColor, fontWeight: '700' }}>Balance Information</Text>
                </View>

                <View style={{ gap: 4 }}>
                    <Text style={[styles.commBalanceText, { color: COLORS.title }]}>
                        <Text style={styles.commBalanceLabel}>Contract Qty: </Text>
                        {commBalance.contract_quantity} {commBalance.quantity_unit}
                        {commBalance.tolerance_percent > 0 && ` (±${commBalance.tolerance_percent}%)`}
                    </Text>
                    <Text style={[styles.commBalanceText, { color: COLORS.title }]}>
                        <Text style={styles.commBalanceLabel}>Tolerance Qty: </Text>
                        {commBalance.tolerance_amount} {commBalance.quantity_unit}
                    </Text>
                    <Text style={[styles.commBalanceText, { color: COLORS.title }]}>
                        <Text style={styles.commBalanceLabel}>Max Allowed: </Text>
                        {commBalance.max_allowed} {commBalance.quantity_unit}
                    </Text>
                    <Text style={[styles.commBalanceText, { color: COLORS.title }]}>
                        <Text style={styles.commBalanceLabel}>Already Loaded: </Text>
                        {commBalance.total_loaded} {commBalance.quantity_unit}
                    </Text>
                    <Text style={[styles.commBalanceText, { marginTop: 4 }]}>
                        <Text style={{ fontWeight: '700', color: textColor, fontSize: 13 }}>
                            Balance: {commBalance.balance_quantity} {commBalance.quantity_unit} / {commBalance.contract_quantity} {commBalance.quantity_unit}
                        </Text>
                    </Text>
                    {isComplete && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
                            <Feather name="alert-triangle" size={14} color={COLORS.danger} />
                            <Text style={{ ...FONTS.fontXs, color: COLORS.danger, fontWeight: '600' }}>
                                Warning: This commodity has reached or exceeded the contract limit!
                            </Text>
                        </View>
                    )}
                </View>

                <View style={[styles.commBalanceBadge, { backgroundColor: isComplete ? '#EF4444' : (isNearComplete ? '#F59E0B' : '#10B981') }]}>
                    <Text style={styles.commBalanceBadgeText}>{completionPercent.toFixed(1)}% Complete</Text>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Update New Loading'} />

            <ScrollView contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 15, paddingTop: 15 }}>

                {/* Unpaid Advance Notification Banner */}
                {hasProformaInvoice && !advanceReceived && proformaInvoice && (
                    <View style={styles.receiptBanner}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <View style={{ flex: 1, marginRight: 10 }}>
                                <Text style={styles.receiptBannerTitle}>Proforma Invoice Unpaid</Text>
                                <Text style={styles.receiptBannerText} numberOfLines={1}>
                                    #{proformaInvoice?.invoice_no} • ₹{parseFloat(proformaInvoice?.amount || proformaInvoice?.invoiced_amount || 0).toLocaleString('en-IN')}
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={handleConfirmAdvanceReceived}
                                disabled={updatingInvoice}
                                style={styles.confirmPayBtn}
                            >
                                {updatingInvoice ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <Text style={styles.confirmPayBtnText}>Confirm Paid</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* --- Mode Selector Header Section --- */}
                {transportChoice === null ? (
                    <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => handleTransportChoice('with')}
                            style={[
                                styles.choiceCard,
                                transportChoice === 'with' && styles.choiceCardActive
                            ]}
                        >
                            <View style={[styles.choiceIconBg, { backgroundColor: '#EEF2FF' }]}>
                                <Feather name="truck" size={30} color="#556ee6" />
                            </View>
                            <Text style={[styles.choiceTitle, transportChoice === 'with' && styles.choiceTitleActive]}>With Transporter</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => handleTransportChoice('without')}
                            style={[
                                styles.choiceCard,
                                transportChoice === 'without' && styles.choiceCardActive
                            ]}
                        >
                            <View style={[styles.choiceIconBg, { backgroundColor: '#E6F7ED' }]}>
                                <Feather name="edit-3" size={30} color="#34c38f" />
                            </View>
                            <Text style={[styles.choiceTitle, transportChoice === 'without' && styles.choiceTitleActive]}>Manual Bility</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    /* Premium Selected Mode Pill Badge - matches web style exactly */
                    <View style={styles.selectedModeContainer}>
                        <View style={styles.selectedModeBadge}>
                            <Feather name={transportChoice === 'with' ? 'truck' : 'edit-3'} size={12} color={COLORS.white} />
                            <Text style={styles.selectedModeBadgeText}>
                                {transportChoice === 'with' ? 'With Transporter' : 'Manual Bility'}
                            </Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => handleTransportChoice(null)}
                            style={styles.changeModeBtn}
                        >
                            <Feather name="refresh-cw" size={11} color={COLORS.primary} />
                            <Text style={styles.changeModeBtnText}>Change Mode</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Inline check / details verification */}
                {renderNominationStatusInline()}

                {/* Main Form Fields */}
                {transportChoice === null ? (
                    <View style={styles.placeholderBox}>
                        <Feather name="info" size={24} color={COLORS.primary} style={{ marginBottom: 8 }} />
                        <Text style={{ ...FONTS.font, color: COLORS.text, opacity: 0.7, textAlign: 'center' }}>
                            Please select a transport arrangement above to proceed.
                        </Text>
                    </View>
                ) : (
                    // Hide form if transporter nomination is pending
                    (transportChoice === 'with' && (!transportRequest || transportRequest.status !== 'TRUCK_NOMINATED' || !truckNomination)) ? null : (
                        <View>

                            {/* --- Contract Balance Summary Card (Sync with web GET API) --- */}
                            {loadingBalance ? (
                                <View style={{ padding: 15, alignItems: 'center' }}>
                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginTop: 8 }}>Loading balance summary...</Text>
                                </View>
                            ) : (
                                balanceReport.length > 0 && (
                                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                            <Feather name="clipboard" size={16} color={COLORS.primary} />
                                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>Contract Balance Summary</Text>
                                        </View>
                                        <View style={{ gap: 10 }}>
                                            {balanceReport.map((item, idx) => {
                                                const completionPercent = item.completion_percent || 0;
                                                const isComplete = completionPercent >= 100 || item.status === 'within_tolerance';
                                                const isNearComplete = completionPercent >= 80 && completionPercent < 100;

                                                const cardBg = isComplete ? '#FFF5F5' : (isNearComplete ? '#FFFDF0' : '#F0FDF4');
                                                const cardBorder = isComplete ? '#FEB2B2' : (isNearComplete ? '#FDE68A' : '#BBF7D0');
                                                const titleColor = isComplete ? COLORS.danger : (isNearComplete ? '#D97706' : '#10B981');

                                                return (
                                                    <View key={idx} style={[styles.balanceItemCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
                                                        <Text style={[styles.balanceItemTitle, { color: titleColor }]}>
                                                            {item.commodity_category_name}
                                                        </Text>
                                                        <Text style={styles.balanceItemSub}>
                                                            {item.commodity_subcategory_name} - {item.commodity_variety_name}
                                                        </Text>
                                                        <Text style={[styles.balanceItemValue, { color: titleColor }]}>
                                                            {item.balance_quantity} {item.quantity_unit} remaining
                                                        </Text>
                                                        <Text style={styles.balanceItemProgressSub}>
                                                            {item.total_loaded} / {item.max_allowed} {item.quantity_unit} ({completionPercent.toFixed(1)}%)
                                                        </Text>
                                                    </View>
                                                );
                                            })}
                                        </View>
                                    </View>
                                )
                            )}

                            {/* Summary Card */}
                            {contract && (
                                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20, backgroundColor: '#EFF6FF', borderColor: '#BFDBFE', borderWidth: 1 }]}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                                        <Feather name="file-text" size={18} color={COLORS.primary} />
                                        <Text style={{ ...FONTS.h6, color: COLORS.primary }}>Contract Summary</Text>
                                    </View>
                                    <View style={{ gap: 8 }}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Contract No:</Text>
                                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>
                                                {contract.contract_number || contract.contract_no || contract.id}
                                            </Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Seller:</Text>
                                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>
                                                {contract.seller_name || 'N/A'}
                                            </Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Buyer:</Text>
                                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>
                                                {contract.buyer_name || 'N/A'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            )}

                            {/* Loading Details */}
                            <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                                <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Loading Details</Text>

                                {/* Date */}
                                <View style={GlobalStyleSheet.inputGroup}>
                                    <Text style={GlobalStyleSheet.label}>Date of Loading</Text>
                                    <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                                        <View pointerEvents="none">
                                            <CustomInput
                                                value={format(loadingDate, 'yyyy-MM-dd')}
                                                icon={<Feather name="calendar" size={18} color="#f7bc3cff" />}
                                                iconPosition="right"
                                                editable={false}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                {/* Truck */}
                                <View style={GlobalStyleSheet.inputGroup}>
                                    <Text style={GlobalStyleSheet.label}>Truck Number</Text>
                                    <CustomInput
                                        placeholder="e.g. MH 12 AB 1234"
                                        value={truckNumber}
                                        onChangeText={setTruckNumber}
                                        editable={transportChoice === 'without'}
                                        icon={<Feather name="truck" size={18} color="#90e91dff" />}
                                        iconPosition="right"
                                    />
                                </View>

                                {/* Driver Name */}
                                <View style={GlobalStyleSheet.inputGroup}>
                                    <Text style={GlobalStyleSheet.label}>Driver Name</Text>
                                    <CustomInput
                                        placeholder="Enter Driver Name"
                                        value={driverName}
                                        onChangeText={setDriverName}
                                        editable={transportChoice === 'without'}
                                        icon={<Feather name="user" size={18} color="#e91d79ff" />}
                                        iconPosition="right"
                                    />
                                </View>

                                {/* Driver Mobile */}
                                <View style={GlobalStyleSheet.inputGroup}>
                                    <Text style={GlobalStyleSheet.label}>Driver Mobile Number</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        {/* <View style={{
                                            backgroundColor: '#f0f0f0',
                                            paddingVertical: 14,
                                            paddingHorizontal: 15,
                                            borderTopLeftRadius: SIZES.radius,
                                            borderBottomLeftRadius: SIZES.radius,
                                            borderWidth: 1,
                                            borderColor: COLORS.borderColor,
                                            borderRightWidth: 0
                                        }}>
                                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>+91</Text>
                                        </View> */}
                                        <View style={{ flex: 1 }}>
                                            <CustomInput
                                                placeholder="Enter Mobile Number"
                                                value={driverMobile}
                                                onChangeText={setDriverMobile}
                                                editable={transportChoice === 'without'}
                                                keyboardType="phone-pad"
                                                maxLength={10}
                                                icon={<Feather name="phone" size={18} color="#e98242ff" />}
                                                iconPosition="right"
                                                inputBorder={false}
                                                inputRounded={false}
                                            />
                                        </View>
                                    </View>
                                </View>
                            </View>

                            {/* Commodity details */}
                            <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                    <Text style={{ ...FONTS.h6, color: COLORS.title }}>Commodity Loading Details</Text>
                                    <TouchableOpacity
                                        onPress={handleAddCommodityRow}
                                        style={{
                                            backgroundColor: COLORS.success,
                                            paddingHorizontal: 12,
                                            paddingVertical: 6,
                                            borderRadius: 4,
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            gap: 5,
                                        }}
                                    >
                                        <Feather name="plus" size={14} color={COLORS.white} />
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.white, fontWeight: '700' }}>Add</Text>
                                    </TouchableOpacity>
                                </View>

                                {selectedCommodities.map((item, index) => {
                                    const selectedComm = commodities.find(c => c.id === item.commodityId);
                                    const displayName = selectedComm ? (selectedComm.commodity_name || selectedComm.name || "Selected Commodity") : "";

                                    return (
                                        <View key={index} style={{ marginBottom: 20, paddingBottom: 20, borderBottomWidth: index < selectedCommodities.length - 1 ? 1 : 0, borderBottomColor: '#eee' }}>
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }}>Commodity {index + 1}</Text>
                                                {selectedCommodities.length > 1 && (
                                                    <TouchableOpacity onPress={() => handleRemoveCommodityRow(index)}>
                                                        <Feather name="trash-2" size={18} color={COLORS.danger} />
                                                    </TouchableOpacity>
                                                )}
                                            </View>

                                            <View style={GlobalStyleSheet.inputGroup}>
                                                <Text style={GlobalStyleSheet.label}>Select Commodity*</Text>
                                                <TouchableOpacity onPress={() => openCommodityModal(index)}>
                                                    <View pointerEvents="none">
                                                        <CustomInput
                                                            value={displayName}
                                                            placeholder="Select commodity..."
                                                            icon={<Feather name="chevron-down" size={18} color={COLORS.text} />}
                                                            iconPosition="right"
                                                            editable={false}
                                                        />
                                                    </View>
                                                </TouchableOpacity>
                                            </View>

                                            {/* Dynamic Commodity Balance info box, triggers upon selection */}
                                            {item.commodityId !== null && renderCommodityBalanceBox(item.commodityId)}

                                            <View style={{ flexDirection: 'row', gap: 15, marginTop: 15 }}>
                                                <View style={{ flex: 1 }}>
                                                    <Text style={GlobalStyleSheet.label}>Loaded Quantity*</Text>
                                                    {(() => {
                                                        const errorMsg = getCommodityQuantityError(item.commodityId, item.quantity);
                                                        return (
                                                            <>
                                                                <CustomInput
                                                                    value={item.quantity}
                                                                    onChangeText={(text) => {
                                                                        const cleaned = text.replace(/[^0-9.]/g, '');
                                                                        const parts = cleaned.split('.');
                                                                        const formatted = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : cleaned;
                                                                        handleCommodityChange(index, 'quantity', formatted);
                                                                    }}
                                                                    placeholder="Quantity"
                                                                    keyboardType="numeric"
                                                                    style={errorMsg ? { borderColor: COLORS.danger } : null}
                                                                    icon={errorMsg ? <Feather name="alert-circle" size={18} color={COLORS.danger} /> : null}
                                                                    iconPosition={errorMsg ? "right" : undefined}
                                                                />
                                                                {!!errorMsg && (
                                                                    <Text style={styles.inlineErrorText}>
                                                                        {errorMsg}
                                                                    </Text>
                                                                )}
                                                            </>
                                                        );
                                                    })()}
                                                </View>
                                                <View style={{ flex: 1 }}>
                                                    <Text style={GlobalStyleSheet.label}>Unit*</Text>
                                                    <CustomInput
                                                        value={item.unit}
                                                        onChangeText={(text) => handleCommodityChange(index, 'unit', text)}
                                                        placeholder="Unit"
                                                    />
                                                </View>
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>

                            {/* Upload Invoice card */}
                            <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                                <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Invoice Document</Text>
                                <View>
                                    <Text style={{ ...FONTS.font, color: COLORS.text, fontWeight: '600', marginBottom: 10 }}>Upload Invoice Image/PDF *</Text>
                                    <View style={{ flexDirection: 'row', gap: 10 }}>
                                        <TouchableOpacity onPress={() => handleUpload('Invoice', 'Camera')} style={styles.uploadBtn}>
                                            <Feather name="camera" size={18} color={COLORS.primary} />
                                            <Text style={styles.uploadBtnText}>Camera</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity onPress={() => handleUpload('Invoice', 'Gallery')} style={styles.uploadBtn}>
                                            <Feather name="upload" size={18} color={COLORS.primary} />
                                            <Text style={styles.uploadBtnText}>Browse</Text>
                                        </TouchableOpacity>
                                    </View>

                                    {/* Invoice image preview */}
                                    {documents.filter(d => d.type === 'Invoice').map((item, docIndex) => (
                                        <View key={docIndex} style={[styles.docItem, { marginTop: 15 }]}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                                                <Image source={{ uri: item.uri }} style={{ height: 40, width: 40, borderRadius: 4, backgroundColor: '#eee' }} />
                                                <Text style={{ ...FONTS.font, color: COLORS.title, flex: 1 }} numberOfLines={1}>{item.name}</Text>
                                            </View>
                                            <TouchableOpacity onPress={() => {
                                                const mainIndex = documents.findIndex(d => d === item);
                                                if (mainIndex !== -1) removeDocument(mainIndex);
                                            }} style={{ padding: 5 }}>
                                                <Feather name="x" size={18} color={COLORS.danger} />
                                            </TouchableOpacity>
                                        </View>
                                    ))}
                                </View>
                            </View>

                            {/* Other Documents */}
                            <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                                <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Upload Other Documents</Text>
                                {documentTypes.map((doc, index) => {
                                    const typeDocs = documents.filter(d => d.type === doc);
                                    return (
                                        <View key={index} style={{ marginBottom: 15, paddingBottom: 15, borderBottomWidth: index < documentTypes.length - 1 ? 1 : 0, borderBottomColor: COLORS.borderColor }}>
                                            <Text style={{ ...FONTS.font, color: COLORS.text, fontWeight: '600', marginBottom: 10 }}>{doc}</Text>
                                            <View style={{ flexDirection: 'row', gap: 10 }}>
                                                <TouchableOpacity onPress={() => handleUpload(doc, 'Camera')} style={styles.uploadBtn}>
                                                    <Feather name="camera" size={18} color={COLORS.primary} />
                                                    <Text style={styles.uploadBtnText}>Camera</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity onPress={() => handleUpload(doc, 'Gallery')} style={styles.uploadBtn}>
                                                    <Feather name="upload" size={18} color={COLORS.primary} />
                                                    <Text style={styles.uploadBtnText}>Browse</Text>
                                                </TouchableOpacity>
                                            </View>
                                            {typeDocs.length > 0 && (
                                                <View style={{ gap: 10, marginTop: 15 }}>
                                                    {typeDocs.map((item, docIndex) => (
                                                        <View key={docIndex} style={styles.docItem}>
                                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                                                                <Image source={{ uri: item.uri }} style={{ height: 40, width: 40, borderRadius: 4, backgroundColor: '#eee' }} />
                                                                <Text style={{ ...FONTS.font, color: COLORS.title, flex: 1 }} numberOfLines={1}>{item.name}</Text>
                                                            </View>
                                                            <TouchableOpacity onPress={() => {
                                                                const mainIndex = documents.findIndex(d => d === item);
                                                                if (mainIndex !== -1) removeDocument(mainIndex);
                                                            }} style={{ padding: 5 }}>
                                                                <Feather name="x" size={18} color={COLORS.danger} />
                                                            </TouchableOpacity>
                                                        </View>
                                                    ))}
                                                </View>
                                            )}
                                        </View>
                                    );
                                })}
                            </View>

                            {/* Submit button */}
                            <TouchableOpacity
                                onPress={handleSubmit}
                                disabled={isSubmitting}
                                style={{
                                    backgroundColor: isSubmitting ? COLORS.borderColor : COLORS.primary,
                                    borderRadius: SIZES.radius,
                                    paddingVertical: 15,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexDirection: 'row',
                                    gap: 10,
                                    shadowColor: COLORS.primary,
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.3,
                                    shadowRadius: 5,
                                    elevation: 5,
                                }}
                            >
                                {isSubmitting ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <>
                                        <Text style={{ ...FONTS.h6, color: COLORS.white }}>Submit Loading Details</Text>
                                        <Feather name="arrow-right" size={20} color={COLORS.white} />
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    )
                )}

            </ScrollView>

            {/* Date Pick Modal */}
            {showDatePicker && (
                <DateTimePicker value={loadingDate} mode="date" display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onDateChange} />
            )}

            {/* Commodity Modal */}
            <Modal animationType="slide" transparent={true} visible={showCommodityModal} onRequestClose={() => setShowCommodityModal(false)}>
                <TouchableWithoutFeedback onPress={() => setShowCommodityModal(false)}>
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
                        <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
                            <View style={{ backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: SIZES.height * 0.7 }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}>
                                    <Text style={{ ...FONTS.h5, color: COLORS.title }}>Select Commodity</Text>
                                    <TouchableOpacity onPress={() => setShowCommodityModal(false)}><Feather name="x" size={24} color={COLORS.title} /></TouchableOpacity>
                                </View>
                                {commodities.length > 0 ? (
                                    <FlatList data={commodities} keyExtractor={(item, index) => item.id || `comm-${index}`} renderItem={({ item }) => {
                                        const name = item.commodity_name || item.name || 'Unknown Commodity';
                                        return (
                                            <TouchableOpacity style={{ paddingVertical: 15, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor, backgroundColor: COLORS.white, borderRadius: 8, marginBottom: 8 }} onPress={() => handleCommoditySelect(item)}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                                    <Feather name="box" size={20} color={COLORS.primary} />
                                                    <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{name}</Text>
                                                </View>
                                            </TouchableOpacity>
                                        );
                                    }} />
                                ) : (
                                    <View style={{ alignItems: 'center', padding: 40 }}><Text style={{ ...FONTS.h6, color: COLORS.label }}>No Commodities Found</Text></View>
                                )}
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Centralized Response Modal */}
            <CustomAlert
                visible={responseModalVisible}
                isSuccess={responseModalSuccess}
                message={responseModalMessage}
                onClose={handleCloseResponseModal}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    receiptBanner: {
        backgroundColor: '#FEF3C7',
        borderWidth: 1,
        borderColor: '#FDE68A',
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 12,
        marginBottom: 16,
    },
    receiptBannerTitle: {
        ...FONTS.fontBold,
        fontSize: 12,
        color: '#B45309',
    },
    receiptBannerText: {
        ...FONTS.fontXs,
        color: '#B45309',
        opacity: 0.9,
        marginTop: 2,
    },
    confirmPayBtn: {
        backgroundColor: '#D97706',
        borderRadius: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    confirmPayBtnText: {
        ...FONTS.fontBold,
        color: COLORS.white,
        fontSize: 11,
    },
    choiceCard: {
        flex: 1,
        backgroundColor: COLORS.white,
        borderRadius: 12,
        paddingVertical: 18,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    choiceCardActive: {
        borderColor: COLORS.primary,
        backgroundColor: '#EFF6FF',
    },
    choiceIconBg: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    choiceTitle: {
        ...FONTS.fontBold,
        fontSize: 12,
        color: COLORS.title,
        textAlign: 'center',
    },
    choiceTitleActive: {
        color: COLORS.primary,
    },
    selectedModeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'transparent',
        paddingHorizontal: 0,
        paddingVertical: 10,
        marginBottom: 20,
    },
    selectedModeBadge: {
        backgroundColor: '#4B5563',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    selectedModeBadgeText: {
        ...FONTS.fontBold,
        fontSize: 11,
        color: COLORS.white,
    },
    changeModeBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    changeModeBtnText: {
        ...FONTS.fontBold,
        fontSize: 11,
        color: COLORS.primary,
    },
    placeholderBox: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 12,
        paddingVertical: 40,
        paddingHorizontal: 20,
        marginTop: 10,
    },
    inlineWarningContainer: {
        flexDirection: 'row',
        gap: 12,
        padding: 15,
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FCA5A5',
        borderRadius: 12,
        marginBottom: 20,
        alignItems: 'center',
    },
    warningTitle: {
        ...FONTS.fontBold,
        fontSize: 13,
        color: COLORS.danger,
    },
    warningSub: {
        ...FONTS.fontXs,
        color: COLORS.danger,
        opacity: 0.8,
        marginTop: 2,
    },
    nomDetailsCard: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        padding: 15,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 4,
        elevation: 1,
        marginBottom: 20,
    },
    nomHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
        paddingBottom: 8,
        marginBottom: 12,
    },
    nomHeaderTitle: {
        ...FONTS.fontBold,
        fontSize: 13,
        color: COLORS.title,
    },
    gridContainer: {
        gap: 10,
    },
    gridRow: {
        flexDirection: 'row',
        gap: 10,
    },
    gridCell: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#F9FAFB',
        padding: 8,
        borderRadius: 8,
    },
    cellIconBg: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: '#EFF6FF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cellLabel: {
        fontSize: 9,
        fontWeight: '600',
        color: '#9CA3AF',
    },
    cellValue: {
        fontSize: 11,
        fontWeight: '700',
        color: '#374151',
        marginTop: 1,
    },
    rateContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
        paddingTop: 10,
        marginTop: 10,
    },
    rateLabel: {
        fontSize: 9,
        fontWeight: '600',
        color: '#9CA3AF',
    },
    rateValue: {
        fontSize: 12,
        fontWeight: '800',
        color: COLORS.primary,
        marginTop: 1,
    },
    advanceValue: {
        fontSize: 12,
        fontWeight: '800',
        color: '#374151',
        marginTop: 1,
    },
    balanceItemCard: {
        borderRadius: 10,
        borderWidth: 1,
        padding: 12,
        marginBottom: 8,
    },
    balanceItemTitle: {
        ...FONTS.fontBold,
        fontSize: 13,
    },
    balanceItemSub: {
        ...FONTS.fontXs,
        color: '#4B5563',
        marginTop: 2,
    },
    balanceItemValue: {
        ...FONTS.fontBold,
        fontSize: 13,
        marginTop: 6,
    },
    balanceItemProgressSub: {
        fontSize: 10,
        color: '#6B7280',
        marginTop: 2,
    },
    commBalanceBox: {
        borderRadius: 8,
        borderWidth: 1,
        padding: 12,
        position: 'relative',
        overflow: 'hidden',
    },
    commBalanceText: {
        fontSize: 11,
        lineHeight: 16,
    },
    commBalanceLabel: {
        fontWeight: '600',
        color: '#6B7280',
    },
    commBalanceBadge: {
        position: 'absolute',
        bottom: 12,
        right: 12,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 4,
    },
    commBalanceBadgeText: {
        color: COLORS.white,
        fontSize: 9,
        fontWeight: '700',
    },
    uploadBtn: {
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.primary,
        borderStyle: 'dashed',
        borderRadius: 8,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
        backgroundColor: '#F3F4F6',
    },
    uploadBtnText: {
        ...FONTS.font,
        color: COLORS.primary,
        fontWeight: '600',
    },
    docItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 10,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 8,
        backgroundColor: COLORS.white,
    },
    inlineErrorText: {
        ...FONTS.fontXs,
        color: COLORS.danger,
        marginTop: 5,
        fontWeight: '600',
    },
});

export default UpdateNewLoading;
