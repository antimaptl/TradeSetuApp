import React, { useState, useRef, useEffect } from 'react';
import {
    SafeAreaView,
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    Modal,
    FlatList,
    StyleSheet,
    TouchableWithoutFeedback,
    Animated,
    Dimensions,
    Easing,
    Platform,
    Alert,
    ActivityIndicator,
    RefreshControl,
    TextInput,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import CustomAlert from '../../components/Modal/CustomAlert';
import ConfirmModal from '../../components/Modal/ConfirmModal';
import AdvanceFilter from '../../components/Filter/AdvanceFilter';
import FeatherIcon from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import ButtonLight from '../../components/Button/ButtonLight';
import ButtonOutline from '../../components/Button/ButtonOutline';
import { 
    searchContractsRequest, 
    clearSearchResults 
} from '../../store/slices/invoice/sendNewInvoice/sendNewInvoiceSlice';
import { 
    cancelInvoiceRequest, 
    resetCancelInvoice 
} from '../../store/slices/invoice/cancelInvoice/cancelInvoiceSlice';
import { getAllContractsWithInvoicesApi } from '../../services/api/invoice/sendNewInvoiceDetails/sendNewInvoiceDetailsApi';

const { width } = Dimensions.get('window');

const CancelAnInvoice = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    
    // Redux state
    const { contracts, loading: searchLoading } = useSelector((state) => state.sendNewInvoice);
    const { loading: cancelLoading, success: cancelSuccess, error: cancelError } = useSelector((state) => state.cancelInvoice);

    // --- View State ---
    const [isCancelling, setIsCancelling] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [searchParams, setSearchParams] = useState({});
    const [allContractsWithInvoices, setAllContractsWithInvoices] = useState([]);
    const [loadingContracts, setLoadingContracts] = useState(false);
    const [contractNo, setContractNo] = useState('');
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [customAlert, setCustomAlert] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'info',
        onConfirm: null
    });

    // Cancel Modal Animation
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
    }, [dispatch]);

    // Handle cancel invoice success/error
    useEffect(() => {
        if (cancelSuccess) {
            setCustomAlert({
                visible: true,
                title: 'Success',
                message: 'Invoice cancelled successfully!',
                type: 'success',
                onConfirm: () => {
                    handleCloseCancelModal();
                    // Refresh contracts list
                    if (Object.keys(searchParams).length > 0) {
                        dispatch(searchContractsRequest(searchParams));
                    }
                    dispatch(resetCancelInvoice());
                }
            });
        }

        if (cancelError) {
            setCustomAlert({
                visible: true,
                title: 'Error',
                message: cancelError,
                type: 'error',
                onConfirm: () => {
                    dispatch(resetCancelInvoice());
                }
            });
        }
    }, [cancelSuccess, cancelError, searchParams, dispatch]);

    // --- Handlers ---
    const handleSearch = () => {
        if (!contractNo.trim()) {
            handleClear();
            return;
        }
        const params = { contract_number: contractNo.trim() };
        setSearchParams(params);
        dispatch(searchContractsRequest(params));
    };

    const handleClear = () => {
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
        if (Object.keys(searchParams).length > 0) {
            setRefreshing(true);
            dispatch(searchContractsRequest(searchParams));
            setTimeout(() => setRefreshing(false), 1000);
        }
    };

    const handleOpenCancelModal = (contract) => {
        setSelectedContract(contract);
        // Select first invoice by default if available
        const invoices = contract.invoices || contract.invoice_details || [];
        if (invoices.length > 0) {
            setSelectedInvoiceId(invoices[0].id);
        }
        setIsCancelling(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();
    };

    const handleCloseCancelModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
        }).start(() => {
            setIsCancelling(false);
            setSelectedContract(null);
            setSelectedInvoiceId(null);
        });
    };

    const handleCloseAlert = () => {
        const confirmCallback = customAlert.onConfirm;
        setCustomAlert(prev => ({ ...prev, visible: false }));
        if (confirmCallback) {
            confirmCallback();
        }
    };

    const confirmCancelInvoice = () => {
        setShowConfirmModal(false);
        dispatch(cancelInvoiceRequest(selectedInvoiceId));
    };

    const handleCancelInvoice = () => {
        if (!selectedInvoiceId) {
            setCustomAlert({
                visible: true,
                title: 'Error',
                message: 'Please select an invoice to cancel',
                type: 'error',
                onConfirm: null
            });
            return;
        }

        setShowConfirmModal(true);
    };

    // Helper function to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString();
        } catch {
            return dateString;
        }
    };

    // Render contract card with invoices
    const renderContractCard = (data) => {
        const invoices = data.invoices || data.invoice_details || [];
        const hasInvoices = invoices.length > 0;

        return (
            <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15 }]} key={data.id}>
                {/* Contract Header */}
                <View style={{ 
                    flexDirection: 'row', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    marginBottom: 12,
                    paddingBottom: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: COLORS.borderColor 
                }}>
                    <View style={{ flex: 1 }}>
                        <Text style={{ ...FONTS.h6, color: COLORS.primary, marginBottom: 4 }}>
                            {data.contract_number || data.id}
                        </Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>
                            {data.seller_name} → {data.buyer_name}
                        </Text>
                    </View>
                    <View style={{ 
                        backgroundColor: data.status?.toLowerCase() === 'active' ? '#E6F7ED' : '#FFF7E6', 
                        paddingHorizontal: 10, 
                        paddingVertical: 4, 
                        borderRadius: 6 
                    }}>
                        <Text style={{ 
                            ...FONTS.fontXs, 
                            color: data.status?.toLowerCase() === 'active' ? COLORS.success : '#FFB020', 
                            fontWeight: '700' 
                        }}>
                            {(data.status || 'Pending').toUpperCase()}
                        </Text>
                    </View>
                </View>

                {/* Contract Details */}
                <View style={{ gap: 6, marginBottom: 12 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>Commodity:</Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '600' }}>
                            {data.commodity_name || data.commodity || (data.commodityDetails && data.commodityDetails[0]?.commodity_name) || (data.commodity_details && data.commodity_details[0]?.commodity_name) || 'N/A'}
                        </Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>Delivery Period:</Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '600' }}>
                            {formatDate(data.delivery_period_from)} - {formatDate(data.delivery_period_to)}
                        </Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>Invoices:</Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '600' }}>
                            {invoices.length} invoice{invoices.length !== 1 ? 's' : ''}
                        </Text>
                    </View>
                </View>

                {/* Actions */}
                <View style={{ 
                    flexDirection: 'row', 
                    gap: 10, 
                    paddingTop: 12, 
                    borderTopWidth: 1, 
                    borderTopColor: COLORS.borderColor 
                }}>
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
                            borderColor: COLORS.primary,
                            gap: 6
                        }}
                    >
                        <FeatherIcon name="eye" size={16} color={COLORS.primary} />
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.primary }}>View</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => handleOpenCancelModal(data)}
                        style={{
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingVertical: 10,
                            borderRadius: SIZES.radius,
                            backgroundColor: COLORS.danger,
                            gap: 6
                        }}
                    >
                        <FeatherIcon name="x-circle" size={16} color={COLORS.white} />
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.white }}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    // --- Render Functions ---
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
            {/* Search Row */}
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 15 }}>
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8f9fa', borderWidth: 1, borderColor: '#e9ecef', borderRadius: 8, paddingHorizontal: 10, height: 42 }}>
                    <FeatherIcon name="search" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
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
                            <FeatherIcon name="x" size={16} color="#9ca3af" />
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
                    <FeatherIcon name="sliders" size={14} color={showAdvanced ? COLORS.white : '#6b7280'} />
                    <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: showAdvanced ? COLORS.white : '#6b7280' }}>Filters</Text>
                    <FeatherIcon name={showAdvanced ? "chevron-up" : "chevron-down"} size={14} color={showAdvanced ? COLORS.white : '#6b7280'} />
                </TouchableOpacity>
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
                        handleClear();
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
                        {Object.keys(searchParams).length > 0 ? `Search Results (${contracts.length})` : `Latest Active Contracts (${contracts.length})`}
                    </Text>
                    {contracts.map((contract) => renderContractCard(contract))}
                </View>
            )}

            {!searchLoading && !loadingContracts && contracts.length === 0 && Object.keys(searchParams).length > 0 && (
                <View style={{ 
                    ...GlobalStyleSheet.card, 
                    padding: 30, 
                    alignItems: 'center',
                    marginTop: 20
                }}>
                    <FeatherIcon name="search" size={50} color={COLORS.text} />
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginTop: 15 }}>No Results Found</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 8, textAlign: 'center' }}>
                        No contracts with invoices match your search criteria.
                    </Text>
                </View>
            )}
        </ScrollView>
    );

    const renderCancelModal = () => {
        if (!selectedContract) return null;
        
        const invoices = selectedContract.invoices || selectedContract.invoice_details || [];
        const selectedInvoice = invoices.find(inv => inv.id === selectedInvoiceId);

        return (
            <Modal visible={isCancelling} transparent animationType="none">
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
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>Cancel Invoice</Text>
                                <TouchableOpacity onPress={handleCloseCancelModal}>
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
                                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow]}>
                                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 10 }}>Select Invoice to Cancel</Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.text, marginBottom: 15 }}>
                                        This contract has <Text style={{ fontWeight: '700' }}>{invoices.length} invoice{invoices.length !== 1 ? 's' : ''}</Text>.
                                        Please select which invoice you want to cancel:
                                    </Text>

                                    {invoices.map((invoice, index) => {
                                        const isActive = selectedInvoiceId === invoice.id;
                                        return (
                                            <TouchableOpacity
                                                key={invoice.id}
                                                onPress={() => setSelectedInvoiceId(invoice.id)}
                                                style={{
                                                    borderWidth: 1,
                                                    borderColor: isActive ? COLORS.danger : COLORS.borderColor,
                                                    backgroundColor: isActive ? '#FEE2E2' : COLORS.white,
                                                    borderRadius: 6,
                                                    padding: 12,
                                                    marginBottom: 10,
                                                    flexDirection: 'row',
                                                    alignItems: 'flex-start'
                                                }}
                                            >
                                                <View style={{
                                                    height: 18, 
                                                    width: 18, 
                                                    borderRadius: 9,
                                                    borderWidth: isActive ? 5 : 1,
                                                    borderColor: isActive ? COLORS.danger : COLORS.borderColor,
                                                    marginRight: 10, 
                                                    marginTop: 2,
                                                    backgroundColor: COLORS.white
                                                }} />
                                                <View style={{ flex: 1 }}>
                                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginBottom: 4 }}>
                                                        Invoice #{index + 1}: {invoice.invoice_no || invoice.invoice_number || `INV-${invoice.id}`}
                                                    </Text>
                                                    <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>
                                                        Type: {invoice.type_of_invoice || 'N/A'} • Amount: ₹{invoice.invoiced_amount || invoice.amount || '0'} • Date: {formatDate(invoice.invoice_date)}
                                                    </Text>
                                                </View>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>

                                {/* Selected Invoice Details */}
                                {selectedInvoice && (
                                    <View style={{
                                        ...GlobalStyleSheet.card,
                                        ...GlobalStyleSheet.shadow,
                                        marginTop: 20,
                                        backgroundColor: '#F0F4F8',
                                        borderRadius: 8,
                                        padding: 15,
                                        borderWidth: 1,
                                        borderColor: '#D0E0EF',
                                    }}>
                                        <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 12 }}>Selected Invoice Details:</Text>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', rowGap: 10 }}>
                                            <View style={{ width: '48%' }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontWeight: '600', marginBottom: 2 }}>Invoice No:</Text>
                                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '700' }}>
                                                    {selectedInvoice.invoice_no || selectedInvoice.invoice_number || `INV-${selectedInvoice.id}`}
                                                </Text>
                                            </View>
                                            <View style={{ width: '48%' }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontWeight: '600', marginBottom: 2 }}>Amount:</Text>
                                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '700' }}>
                                                    ₹{selectedInvoice.invoiced_amount || selectedInvoice.amount || '0.00'}
                                                </Text>
                                            </View>
                                            <View style={{ width: '48%' }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontWeight: '600', marginBottom: 2 }}>Type:</Text>
                                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '700' }}>
                                                    {selectedInvoice.type_of_invoice || selectedInvoice.invoice_type || 'N/A'}
                                                </Text>
                                            </View>
                                            <View style={{ width: '48%' }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontWeight: '600', marginBottom: 2 }}>Invoice Date:</Text>
                                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '700' }}>
                                                    {formatDate(selectedInvoice.invoice_date)}
                                                </Text>
                                            </View>
                                            <View style={{ width: '48%' }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontWeight: '600', marginBottom: 2 }}>Due Date:</Text>
                                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '700' }}>
                                                    {formatDate(selectedInvoice.payment_due_date || selectedInvoice.due_date)}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                )}

                                {/* Warning Note */}
                                <View style={{
                                    marginTop: 15,
                                    backgroundColor: '#FFF8E6',
                                    borderRadius: 8,
                                    padding: 15,
                                    borderWidth: 1,
                                    borderColor: '#FFEAC2',
                                    flexDirection: 'row',
                                    gap: 10,
                                    alignItems: 'center',
                                    marginBottom: 10
                                }}>
                                    <FeatherIcon name="alert-triangle" size={20} color="#D97706" />
                                    <Text style={{ ...FONTS.fontSm, color: '#D97706', flex: 1, fontWeight: '600' }}>
                                        Are you sure you want to cancel this invoice? This action cannot be undone.
                                    </Text>
                                </View>
                            </ScrollView>

                            {/* Action Buttons */}
                            <View style={{ 
                                padding: 15, 
                                borderTopWidth: 1, 
                                borderTopColor: COLORS.borderColor,
                                flexDirection: 'row',
                                gap: 10
                            }}>
                                <TouchableOpacity
                                    onPress={handleCloseCancelModal}
                                    disabled={cancelLoading}
                                    style={{
                                        flex: 1,
                                        paddingVertical: 12,
                                        borderRadius: SIZES.radius,
                                        borderWidth: 1,
                                        borderColor: COLORS.primary,
                                        alignItems: 'center',
                                        flexDirection: 'row',
                                        justifyContent: 'center',
                                        gap: 8,
                                        opacity: cancelLoading ? 0.5 : 1
                                    }}
                                >
                                    <FeatherIcon name="x" size={18} color={COLORS.primary} />
                                    <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.primary }}>Cancel</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={handleCancelInvoice}
                                    disabled={cancelLoading}
                                    style={{
                                        flex: 1,
                                        paddingVertical: 12,
                                        borderRadius: SIZES.radius,
                                        backgroundColor: cancelLoading ? COLORS.borderColor : COLORS.danger,
                                        alignItems: 'center',
                                        flexDirection: 'row',
                                        justifyContent: 'center',
                                        gap: 8
                                    }}
                                >
                                    {cancelLoading ? (
                                        <ActivityIndicator size="small" color={COLORS.white} />
                                    ) : (
                                        <>
                                            <FeatherIcon name="trash-2" size={18} color={COLORS.white} />
                                            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.white }}>Confirm Cancel</Text>
                                        </>
                                    )}
                                </TouchableOpacity>
                            </View>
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
                title={'Cancel An Invoice'}
            />
            {renderSearchScreen()}
            {renderCancelModal()}

            {/* Confirmation Modal */}
            <ConfirmModal
                visible={showConfirmModal}
                status="danger"
                title="Confirm Invoice Cancellation"
                message="Are you sure you want to cancel this invoice? This action cannot be undone."
                confirmText="Yes, Cancel"
                cancelText="Cancel"
                onCancel={() => setShowConfirmModal(false)}
                onConfirm={confirmCancelInvoice}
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
        </SafeAreaView>
    );
};

export default CancelAnInvoice;
