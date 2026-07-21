import React, { useState, useRef, useEffect } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Modal, FlatList, StyleSheet, TouchableWithoutFeedback, Animated, Dimensions, Easing, TextInput, Platform, Alert, ActivityIndicator, RefreshControl, Image, PermissionsAndroid } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import AdvanceFilter from '../../components/Filter/AdvanceFilter';
import CustomAlert from '../../components/Modal/CustomAlert';
import ConfirmModal from '../../components/Modal/ConfirmModal';

import Feather from "react-native-vector-icons/Feather";
import FeatherIcon from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import {
    searchContractsRequest,
    clearSearchResults
} from '../../store/slices/invoice/sendNewInvoice/sendNewInvoiceSlice';
import {
    amendInvoiceRequest,
    resetAmendInvoice
} from '../../store/slices/invoice/amendInvoice/amendInvoiceSlice';
import { getAllContractsWithInvoicesApi } from '../../services/api/invoice/sendNewInvoiceDetails/sendNewInvoiceDetailsApi';

const { width } = Dimensions.get('window');

const AmendAnInvoice = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();

    // Redux state
    const { contracts, loading: searchLoading } = useSelector((state) => state.sendNewInvoice);
    const { loading: amendLoading, success: amendSuccess, error: amendError } = useSelector((state) => state.amendInvoice);

    // --- View State ---
    const [isEditing, setIsEditing] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [contractNo, setContractNo] = useState('');
    const [searchParams, setSearchParams] = useState({});
    const [allContractsWithInvoices, setAllContractsWithInvoices] = useState([]);
    const [loadingContracts, setLoadingContracts] = useState(false);

    // Form State
    const [amendInvoiceNo, setAmendInvoiceNo] = useState('');
    const [amendInvoiceAmount, setAmendInvoiceAmount] = useState('');
    const [amendInvoiceDate, setAmendInvoiceDate] = useState('');
    const [amendPaymentDueDate, setAmendPaymentDueDate] = useState('');
    const [invoiceType, setInvoiceType] = useState('Proforma Invoice');
    const [uploadedImage, setUploadedImage] = useState(null);

    // Date Picker State
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [activeDateField, setActiveDateField] = useState('');
    const [pickerDate, setPickerDate] = useState(new Date());

    // Dialog & Advanced Filter States
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [customAlert, setCustomAlert] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'info',
        onConfirm: null
    });

    // Image Picker Modal State & Animation
    const [imagePickerModal, setImagePickerModal] = useState(false);
    const { width: screenWidth } = Dimensions.get('window');
    const imagePickerAnim = useRef(new Animated.Value(screenWidth)).current;

    useEffect(() => {
        if (imagePickerModal) {
            Animated.spring(imagePickerAnim, {
                toValue: 0,
                friction: 8,
                tension: 50,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(imagePickerAnim, {
                toValue: screenWidth,
                duration: 250,
                useNativeDriver: true,
            }).start();
        }
    }, [imagePickerModal, imagePickerAnim, screenWidth]);

    // Slide Animation
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Fetch all contracts with invoices on mount
    useEffect(() => {
        const fetchContractsWithInvoices = async () => {
            try {
                setLoadingContracts(true);
                const response = await getAllContractsWithInvoicesApi();
                const contractsData = response.data || response || [];
                setAllContractsWithInvoices(contractsData);
                
                // Load latest 10 active contracts with invoices by default
                const activeContracts = contractsData
                    .filter(contract => contract.status === 'active' || contract.status === 'Active')
                    .slice(0, 10);
                
                if (activeContracts.length > 0 && !contracts.length) {
                    dispatch({
                        type: 'sendNewInvoice/searchContractsSuccess',
                        payload: activeContracts
                    });
                }
            } catch (error) {
                console.error('Error fetching contracts with invoices:', error);
            } finally {
                setLoadingContracts(false);
            }
        };

        fetchContractsWithInvoices();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dispatch]);

    // Handle amend invoice success/error
    useEffect(() => {
        if (amendSuccess) {
            setCustomAlert({
                visible: true,
                title: 'Success',
                message: 'Invoice amended successfully!',
                type: 'success',
                onConfirm: () => {
                    dispatch(resetAmendInvoice());
                    setIsEditing(false);
                    handleRefresh();
                }
            });
        }

        if (amendError) {
            setCustomAlert({
                visible: true,
                title: 'Error',
                message: amendError,
                type: 'error',
                onConfirm: () => {
                    dispatch(resetAmendInvoice());
                }
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [amendSuccess, amendError, dispatch]);

    // --- Handlers ---
    const handleSearch = () => {
        console.log('[UI] handleSearch contractNo:', contractNo);
        if (!contractNo.trim()) {
            console.log('[UI] handleSearch: Empty contractNo, clearing search results and reloading default contracts');
            setSearchParams({});
            dispatch(clearSearchResults());
            const activeContracts = allContractsWithInvoices
                .filter(contract => contract.status === 'active' || contract.status === 'Active')
                .slice(0, 10);
            if (activeContracts.length > 0) {
                dispatch({
                    type: 'sendNewInvoice/searchContractsSuccess',
                    payload: activeContracts
                });
            }
            return;
        }
        const params = { contract_number: contractNo.trim() };
        console.log('[UI] handleSearch: Dispatching searchContractsRequest with params:', params);
        setSearchParams(params);
        dispatch(searchContractsRequest(params));
    };

    const handleClear = () => {
        console.log('[UI] handleClear');
        setContractNo('');
        setSearchParams({});
        dispatch(clearSearchResults());
        const activeContracts = allContractsWithInvoices
            .filter(contract => contract.status === 'active' || contract.status === 'Active')
            .slice(0, 10);
        if (activeContracts.length > 0) {
            dispatch({
                type: 'sendNewInvoice/searchContractsSuccess',
                payload: activeContracts
            });
        }
    };

    const handleRefresh = () => {
        console.log('[UI] handleRefresh contractNo:', contractNo);
        setRefreshing(true);
        if (contractNo.trim()) {
            dispatch(searchContractsRequest({ contract_number: contractNo.trim() }));
        } else {
            dispatch(clearSearchResults());
            const activeContracts = allContractsWithInvoices
                .filter(contract => contract.status === 'active' || contract.status === 'Active')
                .slice(0, 10);
            if (activeContracts.length > 0) {
                dispatch({
                    type: 'sendNewInvoice/searchContractsSuccess',
                    payload: activeContracts
                });
            }
        }
        setTimeout(() => setRefreshing(false), 1000);
    };

    const handleOpenAmendModal = (contract) => {
        setSelectedContract(contract);
        const invoices = contract.invoices || contract.invoice_details || [];
        if (invoices.length > 0) {
            const firstInvoice = invoices[0];
            setSelectedInvoiceId(firstInvoice.id);
            // Pre-fill form with existing invoice data
            setAmendInvoiceNo(firstInvoice.invoice_no || firstInvoice.invoice_number || '');
            setAmendInvoiceAmount(firstInvoice.invoiced_amount?.toString() || firstInvoice.invoice_amount?.toString() || '');
            setAmendInvoiceDate(firstInvoice.invoice_date || '');
            setAmendPaymentDueDate(firstInvoice.payment_due_date || '');
            setInvoiceType(firstInvoice.type_of_invoice || firstInvoice.invoice_type || 'Proforma Invoice');
        }
        setIsEditing(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();
    };

    const handleCloseAmendModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
        }).start(() => {
            setIsEditing(false);
            setSelectedContract(null);
            setSelectedInvoiceId(null);
            setAmendInvoiceNo('');
            setAmendInvoiceAmount('');
            setAmendInvoiceDate('');
            setAmendPaymentDueDate('');
            setUploadedImage(null);
            setInvoiceType('Proforma Invoice');
        });
    };

    const confirmUpdateInvoice = () => {
        setShowConfirmModal(false);
        const invoiceData = {
            invoice_no: amendInvoiceNo,
            invoiced_amount: parseFloat(amendInvoiceAmount),
            invoice_date: amendInvoiceDate,
            payment_due_date: amendPaymentDueDate,
            type_of_invoice: invoiceType,
        };
        dispatch(amendInvoiceRequest({ invoiceId: selectedInvoiceId, invoiceData }));
    };

    const handleUpdateInvoice = () => {
        if (!selectedInvoiceId) {
            setCustomAlert({
                visible: true,
                title: 'Error',
                message: 'Please select an invoice to amend',
                type: 'error',
                onConfirm: null
            });
            return;
        }

        if (!amendInvoiceNo || !amendInvoiceAmount || !amendInvoiceDate || !amendPaymentDueDate) {
            setCustomAlert({
                visible: true,
                title: 'Error',
                message: 'Please fill all required fields',
                type: 'error',
                onConfirm: null
            });
            return;
        }

        setShowConfirmModal(true);
    };

    const openDatePicker = (field) => {
        setActiveDateField(field);
        let dateString = '';

        if (field === 'amendInvoice') dateString = amendInvoiceDate;
        else if (field === 'amendDue') dateString = amendPaymentDueDate;

        let currentDate = new Date();
        if (dateString) {
            const parsedDate = new Date(dateString);
            if (!isNaN(parsedDate.getTime())) currentDate = parsedDate;
        }
        setPickerDate(currentDate);
        setShowDatePicker(true);
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setShowDatePicker(false);
            const formatted = format(selectedDate, 'yyyy-MM-dd');

            if (activeDateField === 'amendInvoice') setAmendInvoiceDate(formatted);
            else if (activeDateField === 'amendDue') setAmendPaymentDueDate(formatted);
        } else {
            setShowDatePicker(false);
        }
    };

    const handleCloseAlert = () => {
        const confirmCallback = customAlert.onConfirm;
        setCustomAlert(prev => ({ ...prev, visible: false }));
        if (confirmCallback) {
            confirmCallback();
        }
    };

    const requestCameraPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CAMERA,
                    {
                        title: "Camera Permission",
                        message: "App needs access to your camera to capture document images.",
                        buttonNeutral: "Ask Me Later",
                        buttonNegative: "Cancel",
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

    const handleUpload = async (method) => {
        let options = {
            mediaType: 'photo',
            maxWidth: 1024,
            maxHeight: 1024,
            quality: 1,
        };

        setImagePickerModal(false);

        if (method === 'Camera') {
            const hasPermission = await requestCameraPermission();
            if (!hasPermission) return;

            launchCamera(options, (response) => {
                if (!response.didCancel && response.assets && response.assets.length > 0) {
                    setUploadedImage(response.assets[0].uri);
                }
            });
        } else {
            launchImageLibrary(options, (response) => {
                if (!response.didCancel && response.assets && response.assets.length > 0) {
                    setUploadedImage(response.assets[0].uri);
                }
            });
        }
    };

    const removeImage = () => {
        setUploadedImage(null);
    };

    // Format date helper
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return format(new Date(dateString), 'dd MMM yyyy');
        } catch {
            return dateString;
        }
    };

    // Render contract card
    const renderContractCard = (data) => {
        const invoices = data.invoices || data.invoice_details || [];
        const hasInvoices = invoices.length > 0;
        const deliveryPeriod = data.delivery_from_date && data.delivery_to_date
            ? `${formatDate(data.delivery_from_date)} - ${formatDate(data.delivery_to_date)}`
            : 'N/A';

        return (
            <View
                key={data.id}
                style={{
                    ...GlobalStyleSheet.card,
                    ...GlobalStyleSheet.shadow,
                    padding: 15,
                    marginBottom: 15,
                    borderRadius: 12,
                }}
            >
                {/* Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <View style={{ flex: 1, marginRight: 10 }}>
                        <Text style={{ ...FONTS.h6, color: COLORS.primary, marginBottom: 4 }} numberOfLines={1}>
                            {data.contract_number || `Contract #${data.id}`}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                            <Text style={{ ...FONTS.fontSm, color: COLORS.text }} numberOfLines={1}>{data.seller_name}</Text>
                            <FeatherIcon name="arrow-right" size={12} color={COLORS.text} style={{ marginHorizontal: 4 }} />
                            <Text style={{ ...FONTS.fontSm, color: COLORS.text }} numberOfLines={1}>{data.buyer_name}</Text>
                        </View>
                    </View>
                    <View style={{
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: 12,
                        backgroundColor: (data.status || '').toLowerCase() === 'active' ? '#E6F7ED' : '#FFF7E6',
                        maxWidth: '50%',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Text
                            style={{
                                ...FONTS.fontXs,
                                fontSize: 10,
                                fontWeight: 'bold',
                                color: (data.status || '').toLowerCase() === 'active' ? COLORS.success : '#FFB020'
                            }}
                            numberOfLines={1}
                            adjustsFontSizeToFit
                        >
                            {(data.status || 'N/A').toUpperCase()}
                        </Text>
                    </View>
                </View>

                <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginBottom: 12 }} />

                {/* Details */}
                {(() => {
                    const commodities = data.commodityDetails || data.commodity_details || [];
                    const firstCommodity = commodities[0] || {};
                    const extraCommodities = commodities.length > 1 ? ` +${commodities.length - 1}` : '';
                    
                    const baseCommodity = firstCommodity.commodity_name || firstCommodity.commodityName || data.commodity_name || data.commodity || 'N/A';
                    const commodityName = `${baseCommodity}${extraCommodities}`;
                    const quantityStr = firstCommodity.quantity ? `${firstCommodity.quantity} ${firstCommodity.quantity_unit || ''}` : 'N/A';
                    const priceStr = firstCommodity.price ? `₹${firstCommodity.price}/${firstCommodity.price_unit || ''}` : 'N/A';

                    return (
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, backgroundColor: '#f8fafc', padding: 12, borderRadius: 8 }}>
                            <View style={{ flex: 1.5, marginRight: 8 }}>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4 }}>Commodity</Text>
                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }} numberOfLines={1}>{commodityName}</Text>
                                <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginTop: 2 }} numberOfLines={1}>{quantityStr}</Text>
                            </View>
                            <View style={{ flex: 1.2, alignItems: 'center', marginRight: 8 }}>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4 }}>Price</Text>
                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }} numberOfLines={1}>{priceStr}</Text>
                            </View>
                            <View style={{ flex: 0.8, alignItems: 'flex-end' }}>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4 }}>Invoices</Text>
                                <View style={{ backgroundColor: '#E3F2FD', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: '#1976D2' }}>{invoices.length}</Text>
                                </View>
                            </View>
                        </View>
                    );
                })()}

                {/* Actions */}
                <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('SendNewInvoiceDetails', { contractId: data.id })}
                        style={{
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingVertical: 10,
                            borderRadius: SIZES.radius,
                            borderWidth: 1,
                            borderColor: COLORS.secondary,
                            gap: 6
                        }}
                    >
                        <FeatherIcon name="eye" size={16} color={COLORS.secondary} />
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.secondary }}>View</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => handleOpenAmendModal(data)}
                        disabled={!hasInvoices}
                        style={{
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingVertical: 10,
                            borderRadius: SIZES.radius,
                            backgroundColor: hasInvoices ? COLORS.secondary : '#E2E8F0',
                            gap: 6
                        }}
                    >
                        <FeatherIcon name="edit" size={16} color={hasInvoices ? COLORS.white : '#94A3B8'} />
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: hasInvoices ? COLORS.white : '#94A3B8' }}>Amend</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    // --- Render Functions ---

    // 1. Search Screen
    const renderSearchScreen = () => (
        <ScrollView
            contentContainerStyle={{ paddingBottom: 50, paddingHorizontal: 15, paddingTop: 15 }}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    colors={[COLORS.primary]}
                    tintColor={COLORS.primary}
                />
            }
        >
            {/* Search Card Container */}
            <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { padding: 15, marginBottom: 15, borderRadius: 12 }]}>
                {/* Heading Title */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                    <View style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        backgroundColor: COLORS.primaryLight,
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 12
                    }}>
                        <Feather name="search" size={20} color={COLORS.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 2 }}>Search Contract for Amending Invoice :</Text>
                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Search by contract number</Text>
                    </View>
                </View>
                {/* Search Row */}
                <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 15 }}>
                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8f9fa', borderWidth: 1, borderColor: '#e9ecef', borderRadius: 8, paddingHorizontal: 10, height: 42 }}>
                        <Feather name="search" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
                        <TextInput
                            style={{ flex: 1, ...FONTS.fontSm, color: '#374151', padding: 0 }}
                            placeholder="Search by contract no..."
                            placeholderTextColor="#9ca3af"
                            value={contractNo}
                            onChangeText={(text) => {
                                setContractNo(text);
                                if (text.trim() !== '') {
                                    const q = text.toLowerCase().trim();
                                    const localMatches = (allContractsWithInvoices || []).filter(item => 
                                        (item.contract_number || item.id || '').toString().toLowerCase().includes(q) ||
                                        (item.seller_name || item.seller || '').toLowerCase().includes(q) ||
                                        (item.buyer_name || item.buyer || '').toLowerCase().includes(q)
                                    );
                                    dispatch({
                                        type: 'sendNewInvoice/searchContractsSuccess',
                                        payload: localMatches
                                    });
                                } else {
                                    handleClear();
                                }
                            }}
                        />
                        {contractNo.length > 0 && (
                            <TouchableOpacity onPress={handleClear}>
                                <Feather name="x" size={16} color="#9ca3af" />
                            </TouchableOpacity>
                        )}
                    </View>
                    <TouchableOpacity
                        onPress={() => setShowAdvanced(!showAdvanced)}
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                            paddingHorizontal: 12,
                            height: 42,
                            borderRadius: 8,
                            borderWidth: 1,
                            borderColor: '#e9ecef',
                            backgroundColor: showAdvanced ? COLORS.primary : '#f3f4f8'
                        }}
                    >
                        <Feather name="sliders" size={14} color={showAdvanced ? COLORS.white : '#6b7280'} />
                        <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: showAdvanced ? COLORS.white : '#6b7280' }}>Filters</Text>
                        <Feather name={showAdvanced ? "chevron-up" : "chevron-down"} size={14} color={showAdvanced ? COLORS.white : '#6b7280'} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Advanced Filter Component */}
            {showAdvanced && (
                <AdvanceFilter
                    visible={showAdvanced}
                    onSearch={(params) => {
                        setSearchParams(params);
                        let list = [...(allContractsWithInvoices || [])];
                        if (params.contract_number) {
                            list = list.filter(item => (item.contract_number || '').toString().toLowerCase().includes(params.contract_number.toLowerCase()));
                        }
                        if (params.seller_name) {
                            list = list.filter(item => (item.seller_name || item.seller || '').toLowerCase().includes(params.seller_name.toLowerCase()));
                        }
                        if (params.buyer_name) {
                            list = list.filter(item => (item.buyer_name || item.buyer || '').toLowerCase().includes(params.buyer_name.toLowerCase()));
                        }
                        if (params.commodity) {
                            list = list.filter(item => {
                                const cmds = item.commodityDetails || item.commodity_details || [];
                                const itemCommodity0 = (item.commodity_name || item.commodity || (cmds[0]?.commodity_name) || '').toLowerCase();
                                return itemCommodity0.includes(params.commodity.toLowerCase()) || cmds.some(c => (c.commodity_name || '').toLowerCase().includes(params.commodity.toLowerCase()));
                            });
                        }
                        dispatch({
                            type: 'sendNewInvoice/searchContractsSuccess',
                            payload: list
                        });
                    }}
                    onClear={() => {
                        setSearchParams({});
                        dispatch(clearSearchResults());
                        const activeContracts = allContractsWithInvoices
                            .filter(contract => contract.status === 'active' || contract.status === 'Active')
                            .slice(0, 10);
                        dispatch({
                            type: 'sendNewInvoice/searchContractsSuccess',
                            payload: activeContracts
                        });
                    }}
                />
            )}


            {/* Results Section */}
            {(searchLoading || loadingContracts) && (
                <View style={{ alignItems: 'center', paddingVertical: 30 }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>
                        {searchLoading ? 'Searching contracts...' : 'Loading contracts...'}
                    </Text>
                </View>
            )}

            {!searchLoading && !loadingContracts && contracts.length > 0 && (
                <View style={{ marginTop: 20 }}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>
                        {contractNo ? `Search Results (${contracts.length})` : `Latest Active Contracts (${contracts.length})`}
                    </Text>
                    {contracts.map((contract) => renderContractCard(contract))}
                </View>
            )}

            {!searchLoading && !loadingContracts && contracts.length === 0 && contractNo && (
                <View style={{
                    ...GlobalStyleSheet.card,
                    padding: 30,
                    alignItems: 'center',
                    marginTop: 20
                }}>
                    <FeatherIcon name="search" size={50} color={COLORS.text} />
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginTop: 15 }}>No Results Found</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 8, textAlign: 'center' }}>
                        No contracts with invoices match your search criteria. Try another contract number.
                    </Text>
                </View>
            )}
        </ScrollView>
    );

    // 2. Amend Edit Screen
    const renderAmendModal = () => {
        if (!selectedContract) return null;

        const invoices = selectedContract.invoices || selectedContract.invoice_details || [];

        return (
            <Modal visible={isEditing} transparent animationType="none">
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <Animated.View
                        style={{
                            position: 'absolute',
                            right: 0,
                            top: 0,
                            bottom: 0,
                            width: width,
                            backgroundColor: COLORS.white,
                            transform: [{ translateX: slideAnim }],
                        }}
                    >
                        <SafeAreaView style={{ flex: 1 }}>
                            {/* Modal Header */}
                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                paddingHorizontal: 15,
                                paddingVertical: 15,
                                borderBottomWidth: 1,
                                borderBottomColor: COLORS.borderColor,
                            }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>Amend Invoice</Text>
                                <TouchableOpacity onPress={handleCloseAmendModal}>
                                    <FeatherIcon name="x" size={24} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>

                            <ScrollView contentContainerStyle={{ padding: 15 }}>
                                {/* Contract Info */}
                                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 10 }}>Contract Details</Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.text, marginBottom: 5 }}>
                                        <Text style={{ fontWeight: '600' }}>Contract: </Text>
                                        {selectedContract.contract_number || selectedContract.id}
                                    </Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.text, marginBottom: 5 }}>
                                        <Text style={{ fontWeight: '600' }}>Seller: </Text>
                                        {selectedContract.seller_name}
                                    </Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.text }}>
                                        <Text style={{ fontWeight: '600' }}>Buyer: </Text>
                                        {selectedContract.buyer_name}
                                    </Text>
                                </View>

                                {/* Invoice Selection */}
                                {invoices.length > 0 && (
                                    <View style={{ marginBottom: 20 }}>
                                        <Text style={{ ...FONTS.font, color: COLORS.text, marginBottom: 15 }}>
                                            This contract has <Text style={{ fontWeight: '700' }}>{invoices.length} invoice(s)</Text>. Select one to amend:
                                        </Text>

                                        {invoices.map((invoice, index) => {
                                            const isSelected = selectedInvoiceId === invoice.id;
                                            return (
                                                <TouchableOpacity
                                                    key={invoice.id}
                                                    onPress={() => {
                                                        setSelectedInvoiceId(invoice.id);
                                                        setAmendInvoiceNo(invoice.invoice_no || invoice.invoice_number || '');
                                                        setAmendInvoiceAmount(invoice.invoiced_amount?.toString() || invoice.invoice_amount?.toString() || '');
                                                        setAmendInvoiceDate(invoice.invoice_date || '');
                                                        setAmendPaymentDueDate(invoice.payment_due_date || '');
                                                        setInvoiceType(invoice.type_of_invoice || invoice.invoice_type || 'Proforma Invoice');
                                                    }}
                                                    style={{
                                                        borderWidth: 1,
                                                        borderColor: isSelected ? COLORS.primary : COLORS.borderColor,
                                                        backgroundColor: isSelected ? '#EFF6FF' : COLORS.white,
                                                        borderRadius: 6,
                                                        padding: 12,
                                                        marginBottom: 10,
                                                        flexDirection: 'row',
                                                        alignItems: 'flex-start'
                                                    }}
                                                >
                                                    <View style={{
                                                        height: 18, width: 18, borderRadius: 9,
                                                        borderWidth: isSelected ? 5 : 1,
                                                        borderColor: isSelected ? COLORS.primary : COLORS.borderColor,
                                                        marginRight: 10, marginTop: 2,
                                                        backgroundColor: COLORS.white
                                                    }} />
                                                    <View style={{ flex: 1 }}>
                                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginBottom: 4 }}>
                                                            Invoice #{index + 1}: {invoice.invoice_no || invoice.invoice_number || invoice.id}
                                                        </Text>
                                                        <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>
                                                            Type: {invoice.type_of_invoice || invoice.invoice_type || 'N/A'} | Amount: ₹{invoice.invoiced_amount || invoice.invoice_amount || '0.00'} | Date: {formatDate(invoice.invoice_date)}
                                                        </Text>
                                                    </View>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                )}

                                {/* Invoice Type */}
                                <View style={{ marginBottom: 20 }}>
                                    <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                                        <Text style={{ ...FONTS.font, color: COLORS.title }}>Type Of Invoice</Text>
                                        <Text style={{ ...FONTS.font, color: COLORS.danger }}> *</Text>
                                    </View>
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 15 }}>
                                        {[
                                            'Proforma Invoice',
                                            'Final Invoice',
                                            'Invoice towards cancellation loss'
                                        ].map((type, i) => {
                                            const isSelected = invoiceType === type;
                                            return (
                                                <TouchableOpacity
                                                    key={i}
                                                    onPress={() => setInvoiceType(type)}
                                                    style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
                                                >
                                                    <View style={{
                                                        height: 18, width: 18, borderRadius: 9,
                                                        borderWidth: isSelected ? 5 : 1,
                                                        borderColor: isSelected ? COLORS.primary : COLORS.borderColor,
                                                        backgroundColor: COLORS.white
                                                    }} />
                                                    <Text style={{ ...FONTS.font, color: COLORS.text }}>{type}</Text>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                </View>

                                {/* Form Fields */}
                                <View style={GlobalStyleSheet.inputGroup}>
                                    <View style={{ flexDirection: 'row' }}>
                                        <Text style={GlobalStyleSheet.label}>Invoice No</Text>
                                        <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> *</Text>
                                    </View>
                                    <CustomInput value={amendInvoiceNo} onChangeText={setAmendInvoiceNo} />
                                </View>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <View style={{ flexDirection: 'row' }}>
                                        <Text style={GlobalStyleSheet.label}>Invoiced Amount</Text>
                                        <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> *</Text>
                                    </View>
                                    <CustomInput value={amendInvoiceAmount} onChangeText={setAmendInvoiceAmount} keyboardType="numeric" />
                                </View>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <View style={{ flexDirection: 'row' }}>
                                        <Text style={GlobalStyleSheet.label}>Invoice Date</Text>
                                        <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> *</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => openDatePicker('amendInvoice')}>
                                        <View pointerEvents="none">
                                            <CustomInput
                                                value={amendInvoiceDate}
                                                icon={<FeatherIcon name="calendar" size={18} color={COLORS.text} />}
                                                iconPosition="right"
                                                editable={false}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <View style={{ flexDirection: 'row' }}>
                                        <Text style={GlobalStyleSheet.label}>Payment Due Date</Text>
                                        <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> *</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => openDatePicker('amendDue')}>
                                        <View pointerEvents="none">
                                            <CustomInput
                                                value={amendPaymentDueDate}
                                                icon={<FeatherIcon name="calendar" size={18} color={COLORS.text} />}
                                                iconPosition="right"
                                                editable={false}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                {/* Upload Section */}
                                <View style={{ marginBottom: 25 }}>
                                    <Text style={{ ...GlobalStyleSheet.label, marginBottom: 8 }}>Upload Invoice</Text>
                                    <View style={{
                                        borderWidth: 1, borderColor: COLORS.borderColor, borderStyle: 'dashed', borderRadius: SIZES.radius,
                                        padding: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAFAFA'
                                    }}>
                                        {!uploadedImage ? (
                                            <TouchableOpacity onPress={() => setImagePickerModal(true)} style={{ alignItems: 'center' }}>
                                                <View style={{
                                                    height: 45, width: 45, borderRadius: 25, backgroundColor: COLORS.primaryLight,
                                                    alignItems: 'center', justifyContent: 'center', marginBottom: 8
                                                }}>
                                                    <FeatherIcon name="upload-cloud" size={20} color={COLORS.primary} />
                                                </View>
                                                <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600' }}>Click to Upload</Text>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginTop: 4 }}>JPG, PNG (max. 5MB)</Text>
                                            </TouchableOpacity>
                                        ) : (
                                            <View style={{ width: '100%', alignItems: 'center' }}>
                                                <View style={{ height: 150, width: '100%', borderRadius: 8, overflow: 'hidden', marginBottom: 10 }}>
                                                    <Image source={{ uri: uploadedImage }} style={{ height: '100%', width: '100%', resizeMode: 'cover' }} />
                                                </View>
                                                <TouchableOpacity
                                                    onPress={removeImage}
                                                    style={{
                                                        flexDirection: 'row', alignItems: 'center', gap: 5,
                                                        paddingHorizontal: 12, paddingVertical: 6,
                                                        backgroundColor: '#fee2e2', borderRadius: 20
                                                    }}
                                                >
                                                    <FeatherIcon name="trash-2" size={14} color="#ef4444" />
                                                    <Text style={{ ...FONTS.fontXs, color: '#ef4444', fontWeight: 'bold' }}>Remove File</Text>
                                                </TouchableOpacity>
                                            </View>
                                        )}
                                    </View>
                                </View>

                                {/* Action Buttons */}
                                <View style={{ flexDirection: 'row', gap: 15, marginTop: 20, justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 20 }}>
                                    <TouchableOpacity
                                        onPress={handleCloseAmendModal}
                                        disabled={amendLoading}
                                        style={{
                                            flex: 1,
                                            paddingVertical: 12,
                                            borderRadius: SIZES.radius,
                                            backgroundColor: '#fee2e2',
                                            alignItems: 'center',
                                            flexDirection: 'row',
                                            justifyContent: 'center',
                                            gap: 8
                                        }}
                                    >
                                        <FeatherIcon name="x-circle" size={18} color="#ef4444" />
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: '#ef4444' }}>Cancel</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={handleUpdateInvoice}
                                        disabled={amendLoading}
                                        style={{
                                            flex: 1,
                                            paddingVertical: 12,
                                            borderRadius: SIZES.radius,
                                            backgroundColor: amendLoading ? COLORS.borderColor : COLORS.secondary,
                                            alignItems: 'center',
                                            flexDirection: 'row',
                                            justifyContent: 'center',
                                            gap: 8
                                        }}
                                    >
                                        {amendLoading ? (
                                            <ActivityIndicator size="small" color={COLORS.white} />
                                        ) : (
                                            <>
                                                <FeatherIcon name="save" size={18} color={COLORS.white} />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white }}>Update Invoice</Text>
                                            </>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </ScrollView>
                        </SafeAreaView>
                    </Animated.View>
                </View>
            </Modal>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Amend An Invoice'}
            />
            {renderSearchScreen()}
            {renderAmendModal()}

            {/* Date Time Picker */}
            {showDatePicker && (
                <DateTimePicker
                    value={pickerDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                />
            )}

            {/* Confirmation Modal */}
            <ConfirmModal
                visible={showConfirmModal}
                status="warning"
                title="Confirm Amendment"
                message="Are you sure you want to amend this invoice?"
                confirmText="Yes, Update"
                cancelText="Cancel"
                onCancel={() => setShowConfirmModal(false)}
                onConfirm={confirmUpdateInvoice}
            />

            {/* Custom Alert */}
            <CustomAlert
                visible={customAlert.visible}
                title={customAlert.title}
                message={customAlert.message}
                type={customAlert.type}
                onClose={handleCloseAlert}
                onConfirm={handleCloseAlert}
            />

            {/* Image Picker Action Modal */}
            <Modal visible={imagePickerModal} transparent animationType="fade" onRequestClose={() => setImagePickerModal(false)}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
                    <TouchableOpacity style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} onPress={() => setImagePickerModal(false)} />
                    
                    <Animated.View style={{ 
                        backgroundColor: COLORS.white, 
                        borderRadius: 20, 
                        padding: 24, 
                        width: '100%', 
                        maxWidth: 340,
                        transform: [{ translateX: imagePickerAnim }],
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                    }}>
                        <View style={{ alignItems: 'center', marginBottom: 20 }}>
                            <View style={{ height: 60, width: 60, borderRadius: 30, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 15 }}>
                                <Feather name="upload-cloud" size={28} color={COLORS.primary} />
                            </View>
                            <Text style={{ ...FONTS.h5, color: COLORS.title }}>Upload Invoice</Text>
                            <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 5 }}>Select the source to upload your invoice document</Text>
                        </View>

                        <View style={{ gap: 12 }}>
                            <TouchableOpacity
                                onPress={() => handleUpload('Camera')}
                                style={{ flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 12, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0' }}
                            >
                                <View style={{ height: 40, width: 40, borderRadius: 20, backgroundColor: '#E0F5F1', alignItems: 'center', justifyContent: 'center', marginRight: 15 }}>
                                    <Feather name="camera" size={18} color="#00BA88" />
                                </View>
                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>Take a Photo</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => handleUpload('Gallery')}
                                style={{ flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 12, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0' }}
                            >
                                <View style={{ height: 40, width: 40, borderRadius: 20, backgroundColor: '#E6F2F7', alignItems: 'center', justifyContent: 'center', marginRight: 15 }}>
                                    <Feather name="image" size={18} color="#5388D8" />
                                </View>
                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>Choose from Gallery</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity 
                            onPress={() => setImagePickerModal(false)} 
                            style={{ 
                                marginTop: 20, 
                                paddingVertical: 12, 
                                alignItems: 'center', 
                                backgroundColor: '#F3F4F6', 
                                borderRadius: 12 
                            }}
                        >
                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '700', fontSize: 15 }}>Cancel</Text>
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </Modal>

        </SafeAreaView>
    );
};

export default AmendAnInvoice;
