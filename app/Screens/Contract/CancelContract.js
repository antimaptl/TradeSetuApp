import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Modal, FlatList, TouchableWithoutFeedback, Platform, Animated, Dimensions, Easing, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import CustomAlert from '../../components/Modal/CustomAlert';
import AdvanceFilter from '../../components/Filter/AdvanceFilter';
import SearchBar from '../../components/SearchBar';
import FeatherIcon from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import { useDispatch, useSelector } from 'react-redux';
import { getAllContractsRequest } from '../../store/slices/contract/allContract/allContractSlice';
import { cancelContractRequest, resetCancelContract } from '../../store/slices/contract/cancelContract/cancelContractSlice';
import { getAllPartiesRequest } from '../../store/slices/party/allParty/allPartySlice';
import { getCategoriesRequest } from '../../store/slices/QualityandRebate/addQualityandRebate/addQualityandRebateSlice';
import axiosInstance from '../../services/api/axiosInstance';
import { fetchContractRoleAndPermissions, fetchContractLoadingsSummary } from '../../services/contract/contractPermissions';
import Feather from 'react-native-vector-icons/Feather';

const TO_MT = {
  mt: 1, "metric tonne": 1, "metric ton": 1, tonne: 1, t: 1,
  ton: 0.907185, "short ton": 0.907185,
  quintal: 0.1, qtl: 0.1, q: 0.1,
  kg: 0.001, kilogram: 0.001, kgs: 0.001,
  g: 0.000001, gram: 0.000001,
  maund: 0.04, md: 0.04,
  bag: 0.05,
};

const toMT = (qty, unit) => {
  const q = parseFloat(qty) || 0;
  if (!q) return 0;
  const key = (unit || "mt").toString().toLowerCase().trim();
  const factor = TO_MT[key] ?? 1; // unknown unit → assume MT
  return q * factor;
};

const LabelWithIcon = ({ icon, label }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>{icon}</View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{label}</Text>
    </View>
);

const { width } = Dimensions.get('window');

const CancelContract = (props) => {
    const navigation = useNavigation();
    const dispatch = useDispatch();

    // Redux state selectors
    const { contracts, isLoading, error } = useSelector(state => state.allContract);
    const { parties } = useSelector(state => state.allParty);
    const { categories } = useSelector(state => state.addQualityandRebate);
    const { isCancelling, cancelSuccess, cancelError } = useSelector(state => state.cancelContract);
    const authUser = useSelector(state => state.auth.user) || {};
    const companyId = authUser.company_id;

    // --- State ---
    const [quickSearch, setQuickSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('active');
    const [showAdvanced, setShowAdvanced] = useState(false);

    // Advanced search states
    const [advContractNo, setAdvContractNo] = useState('');
    const [advSeller, setAdvSeller] = useState('');
    const [advBuyer, setAdvBuyer] = useState('');
    const [advCommodity, setAdvCommodity] = useState('');
    const [advDateFrom, setAdvDateFrom] = useState('');
    const [advDateTo, setAdvDateTo] = useState('');

    const [cancellationReason, setCancellationReason] = useState('');
    const [checkLoading, setCheckLoading] = useState(false);
    const [cancelCheck, setCancelCheck] = useState({
        status: 'idle', // 'idle' | 'checking' | 'allowed' | 'blocked'
        icon: 'alert-circle',
        color: COLORS.warning,
        bg: COLORS.orangeBg,
        title: '',
        message: '',
    });

    // Dates picker state
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [activeDateField, setActiveDateField] = useState('from'); // 'from' or 'to'
    const [pickerDate, setPickerDate] = useState(new Date());

    // Dropdown Modal
    const [modalVisible, setModalVisible] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(''); // 'seller', 'buyer', 'commodity'

    // Cancel Modal State
    const [cancelModalVisible, setCancelModalVisible] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    // CustomAlert States
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('info');
    const [alertConfirmHandler, setAlertConfirmHandler] = useState(null);

    const showAlert = (title, message, type = 'info', onConfirm = null) => {
        setAlertTitle(title);
        setAlertMessage(message);
        setAlertType(type);
        setAlertConfirmHandler(() => onConfirm);
        setAlertVisible(true);
    };

    // Initial Load
    useEffect(() => {
        dispatch(getAllContractsRequest());
        dispatch(getAllPartiesRequest());
        if (companyId) {
            dispatch(getCategoriesRequest(companyId));
        }
    }, [dispatch, companyId]);

    // Handle Cancel Success/Error
    useEffect(() => {
        if (cancelSuccess) {
            showAlert('Success', 'Contract cancelled successfully', 'success', () => {
                dispatch(resetCancelContract());
                handleCloseCancelModal();
                dispatch(getAllContractsRequest()); // Refresh list
            });
        }

        if (cancelError) {
            showAlert('Error', cancelError || 'Failed to cancel contract', 'error', () => {
                dispatch(resetCancelContract());
            });
        }
    }, [cancelSuccess, cancelError, dispatch]);

    // Derived Options for Dropdowns
    const options = useMemo(() => {
        const sellers = (parties || []).map(p => ({ title: p.party_name }));
        const buyers = (parties || []).map(p => ({ title: p.party_name }));
        const commodities = (categories || []).map(c => ({ title: c.category_name }));
        return { sellers, buyers, commodities };
    }, [parties, categories]);

    // Filtering Logic
    const filteredResults = useMemo(() => {
        let list = [...contracts];

        // 1. Status Filter
        if (statusFilter !== 'all') {
            list = list.filter(item => {
                const itemStatus = (item.status || '').toLowerCase();
                return itemStatus === statusFilter;
            });
        }

        // 2. Quick Search
        if (quickSearch.trim()) {
            const q = quickSearch.toLowerCase();
            list = list.filter(item => 
                (item.contract_number || item.id || '').toString().toLowerCase().includes(q) ||
                (item.seller_name || item.seller || '').toLowerCase().includes(q) ||
                (item.buyer_name || item.buyer || '').toLowerCase().includes(q)
            );
        }

        // 3. Advanced Filters
        if (advContractNo.trim()) {
            list = list.filter(item => 
                (item.contract_number || item.id || '').toString().toLowerCase().includes(advContractNo.toLowerCase())
            );
        }
        if (advSeller) {
            list = list.filter(item => 
                (item.seller_name || item.seller || '').toLowerCase() === advSeller.toLowerCase()
            );
        }
        if (advBuyer) {
            list = list.filter(item => 
                (item.buyer_name || item.buyer || '').toLowerCase() === advBuyer.toLowerCase()
            );
        }
        if (advCommodity) {
            list = list.filter(item => {
                const cmds = item.commodityDetails || item.commodity_details || [];
                const itemCommodity0 = (item.commodity_name || item.commodity || (cmds[0]?.commodity_name) || '').toLowerCase();
                return itemCommodity0 === advCommodity.toLowerCase() || cmds.some(c => (c.commodity_name || '').toLowerCase() === advCommodity.toLowerCase());
            });
        }
        if (advDateFrom) {
            list = list.filter(item => {
                const itemDate = new Date(item.created_at || item.createdAt);
                return !isNaN(itemDate.getTime()) && itemDate >= new Date(advDateFrom);
            });
        }
        if (advDateTo) {
            list = list.filter(item => {
                const itemDate = new Date(item.created_at || item.createdAt);
                return !isNaN(itemDate.getTime()) && itemDate <= new Date(advDateTo);
            });
        }

        return list;
    }, [contracts, statusFilter, quickSearch, advContractNo, advSeller, advBuyer, advCommodity, advDateFrom, advDateTo]);


    // --- Handlers ---

    // Date Picker
    const openDatePicker = (field) => {
        setActiveDateField(field);
        setPickerDate(new Date());
        setShowDatePicker(true);
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setShowDatePicker(false);
            const dateStr = selectedDate.toISOString().split('T')[0];
            if (activeDateField === 'from') setAdvDateFrom(dateStr);
            else setAdvDateTo(dateStr);
        } else {
            setShowDatePicker(false);
        }
    };

    // Dropdown
    const openDropdown = (type) => {
        setActiveDropdown(type);
        setModalVisible(true);
    };

    const handleSelectOption = (item) => {
        const val = item.title === 'All / Clear' ? '' : item.title;
        if (activeDropdown === 'seller') setAdvSeller(val);
        else if (activeDropdown === 'buyer') setAdvBuyer(val);
        else if (activeDropdown === 'commodity') setAdvCommodity(val);
        setModalVisible(false);
    };

    const getDropdownData = () => {
        let baseData = [];
        if (activeDropdown === 'seller') baseData = options.sellers;
        else if (activeDropdown === 'buyer') baseData = options.buyers;
        else if (activeDropdown === 'commodity') baseData = options.commodities;

        if (activeDropdown === 'seller' || activeDropdown === 'buyer' || activeDropdown === 'commodity') {
            return [{ title: 'All / Clear' }, ...baseData];
        }
        return baseData;
    };

    const getDropdownTitle = () => {
        if (activeDropdown === 'seller') return "Select Seller";
        if (activeDropdown === 'buyer') return "Select Buyer";
        if (activeDropdown === 'commodity') return "Select Commodity";
        return "Select Option";
    };

    const handleClearAdvanced = () => {
        setAdvContractNo('');
        setAdvSeller('');
        setAdvBuyer('');
        setAdvCommodity('');
        setAdvDateFrom('');
        setAdvDateTo('');
        setQuickSearch('');
    };

    // --- Cancellation Modal Logic ---
    const handleOpenCancelModal = async (contract) => {
        if (!contract || !contract.id) return;

        setSelectedContract(contract);
        setCancellationReason('');
        setCancelCheck({
            status: 'checking',
            icon: 'loader',
            color: COLORS.primary,
            bg: COLORS.pinkLight,
            title: 'Checking Permissions...',
            message: '',
        });
        setCancelModalVisible(true);
        setCheckLoading(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();

        try {
            // 1. Role permission check (only broker with can_cancel permission)
            const roleInfo = await fetchContractRoleAndPermissions(contract.id);
            if (!roleInfo.canCancel) {
                setCancelCheck({
                    status: 'blocked',
                    icon: 'shield-off',
                    color: COLORS.danger,
                    bg: COLORS.redBg,
                    title: 'Cancellation Not Permitted',
                    message: `${roleInfo.roleLabel} does not have permission to cancel this contract. Only a Broker with cancel permission can cancel.`,
                });
                return;
            }

            // 2. Loadings check (allow only when total loadings === 0)
            setCancelCheck(prev => ({
                ...prev,
                title: 'Checking Loadings Status...',
            }));
            const loadingInfo = await fetchContractLoadingsSummary(contract.id);
            if (loadingInfo.hasLoading) {
                setCancelCheck({
                    status: 'blocked',
                    icon: 'truck',
                    color: COLORS.warning,
                    bg: COLORS.orangeBg,
                    title: 'Cancellation Not Allowed',
                    message: `This contract already has ${loadingInfo.totalLoadings} loading(s) recorded. Since loading has started, this contract cannot be cancelled.`,
                });
                return;
            }

            // 3. All checks pass -> allow reason input & submission
            setCancelCheck({
                status: 'allowed',
                icon: 'check-circle',
                color: COLORS.success,
                bg: COLORS.greenAlertBg,
                title: '',
                message: '',
            });
        } catch (error) {
            console.error("Check Error:", error);
            setCancelCheck({
                status: 'blocked',
                icon: 'alert-circle',
                color: COLORS.danger,
                bg: COLORS.redBg,
                title: 'Check Failed',
                message: error?.response?.data?.message || 'Failed to verify contract status. Please try again.',
            });
        } finally {
            setCheckLoading(false);
        }
    };

    const handleCloseCancelModal = () => {
        setCancelModalVisible(false);
        setSelectedContract(null);
    };

    const handleSubmitCancellation = () => {
        if (!selectedContract || !selectedContract.id || cancelCheck.status !== 'allowed') return;
        if (!cancellationReason.trim()) {
            showAlert("Required", "Please enter a cancellation reason.", "warning");
            return;
        }

        const payload = {
            contract_id: selectedContract.id,
            cancellation_reason: cancellationReason
        };

        dispatch(cancelContractRequest(payload));
    };


    const renderResultItem = ({ item }) => {
        const contractId = item.contract_number || item.id;
        const status = item.status || 'Active';
        const buyerName = item.buyer_name || item.buyer || '-';
        const sellerName = item.seller_name || item.seller || '-';
        const commodityDetails = item.commodityDetails || [];
        const totalQty = commodityDetails.reduce((sum, c) => sum + toMT(c.quantity, c.quantity_unit), 0);
        const period = (item.delivery_period_from && item.delivery_period_to)
            ? `${item.delivery_period_from.split('T')[0]} - ${item.delivery_period_to.split('T')[0]}`
            : '-';

        return (
            <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15, paddingHorizontal: 15, paddingVertical: 15 }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, fontSize: 16 }}>{contractId}</Text>
                    <View style={{ backgroundColor: status === 'active' || status === 'Active' ? COLORS.successLight : COLORS.dangerLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 }}>
                        <Text style={{ ...FONTS.fontXs, color: status === 'active' || status === 'Active' ? COLORS.success : COLORS.danger, fontWeight: '700' }}>{status.toUpperCase()}</Text>
                    </View>
                </View>

                <View style={{ gap: 8 }}>
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Buyer:</Text>
                        <Text style={styles.detailValue}>{buyerName}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Seller:</Text>
                        <Text style={styles.detailValue}>{sellerName}</Text>
                    </View>

                    {/* Multiple Commodities */}
                    <View style={{ marginVertical: 4 }}>
                        <Text style={[styles.detailLabel, { marginBottom: 6 }]}>Commodities:</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                            {commodityDetails.map((c, ci) => (
                                <View
                                    key={ci}
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        paddingHorizontal: 8,
                                        paddingVertical: 4,
                                        borderRadius: 12,
                                        backgroundColor: '#f3f4f8',
                                        borderWidth: 1,
                                        borderColor: '#e9ecef',
                                        gap: 4,
                                    }}
                                >
                                    <Feather name="package" size={10} color="#556ee6" />
                                    <Text style={{ ...FONTS.fontXs, fontWeight: '600', color: '#556ee6', fontSize: 11 }}>
                                        {c.commodity_name || 'Commodity'}
                                    </Text>
                                    {c.price ? (
                                        <Text style={{ ...FONTS.fontXs, fontWeight: '500', color: '#374151', fontSize: 11 }}>
                                            · ₹{c.price}/{c.price_unit || 'MT'}
                                        </Text>
                                    ) : null}
                                    {c.quantity ? (
                                        <Text style={{ ...FONTS.fontXs, fontWeight: '500', color: '#6b7280', fontSize: 11 }}>
                                            ({c.quantity} {c.quantity_unit || 'MT'})
                                        </Text>
                                    ) : null}
                                </View>
                            ))}
                        </View>
                    </View>

                    {totalQty > 0 && (
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Total Qty (MT):</Text>
                            <View style={{ backgroundColor: '#eef2ff', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                                <Text style={{ ...FONTS.fontXs, color: '#4f46e5', fontWeight: '700' }}>{totalQty.toFixed(2)} MT</Text>
                            </View>
                        </View>
                    )}

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Period:</Text>
                        <Text style={styles.detailValue}>{period}</Text>
                    </View>
                </View>

                {/* Actions */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, gap: 10, borderTopWidth: 1, borderTopColor: COLORS.borderColor, paddingTop: 10 }}>

                    <View style={{ width: 100, }}>
                        <TouchableOpacity
                            onPress={() => navigation.navigate('ContractDetails', { contractId: item.id || item.contract_id })}
                            style={{
                                flex: 1,
                                backgroundColor: COLORS.input,
                                paddingVertical: 8,
                                borderRadius: 8,
                                alignItems: 'center',
                                flexDirection: 'row',
                                justifyContent: 'center',
                                gap: 5
                            }}
                        >
                            <Feather name="eye" size={16} color={COLORS.text} />
                            <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.text }}>View</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ width: 100 }}>
                        <TouchableOpacity
                            onPress={() => handleOpenCancelModal(item)}
                            disabled={status.toLowerCase() === 'cancelled' || isCancelling}
                            style={{
                                paddingVertical: 8,
                                backgroundColor: COLORS.danger,
                                borderRadius: 6,
                                alignItems: 'center'
                            }}
                        >
                            <Text style={{ ...FONTS.font, color: COLORS.white }}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Cancel Contract'} />

            {/* FIXED TOP FILTER BAR */}
            <View style={{ backgroundColor: COLORS.white, padding: 15, borderBottomWidth: 1, borderBottomColor: COLORS.borderColorLight }}>
                <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 12 }}>
                    {/* Search Input */}
                    <SearchBar
                        placeholder="Search by contract no., seller..."
                        value={quickSearch}
                        onChangeText={setQuickSearch}
                        containerStyle={{ flex: 1 }}
                    />

                    {/* Advanced Filter Button */}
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

                {/* Status Segment Tabs */}
                <View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 5 }}>
                        {[
                            { key: 'all',       label: 'All',       color: '#556ee6', bg: '#eef0fb' },
                            { key: 'active',    label: 'Active',    color: '#0ab39c', bg: '#e6f9f6' },
                            { key: 'pending',   label: 'Pending',   color: '#fd7e14', bg: '#fff3e0' },
                            { key: 'completed', label: 'Completed', color: '#6f42c1', bg: '#f0ebff' },
                            { key: 'cancellation_requested', label: 'Cancel Req.', color: '#f46a6a', bg: '#fff5f5' }
                        ].map(tab => {
                            const isSelected = statusFilter === tab.key;
                            return (
                                <TouchableOpacity
                                    key={tab.key}
                                    onPress={() => setStatusFilter(tab.key)}
                                    style={{
                                        paddingHorizontal: 14,
                                        paddingVertical: 6,
                                        borderRadius: 20,
                                        backgroundColor: isSelected ? tab.color : tab.bg,
                                        borderWidth: 1,
                                        borderColor: isSelected ? tab.color : `${tab.color}20`,
                                    }}
                                >
                                    <Text style={{
                                        ...FONTS.fontXs,
                                        fontWeight: '700',
                                        color: isSelected ? COLORS.white : tab.color,
                                    }}>
                                        {tab.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 50, paddingHorizontal: 15, paddingTop: 15 }}>

                {/* Collapsible Advanced Search Panel */}
                <AdvanceFilter
                    visible={showAdvanced}
                    onClose={() => setShowAdvanced(false)}
                    parties={parties}
                    commodities={categories}
                    onApply={(filters) => {
                        setAdvContractNo(filters.contract_number || '');
                        setAdvSeller(filters.seller_name || '');
                        setAdvBuyer(filters.buyer_name || '');
                        setAdvCommodity(filters.commodity || '');
                        setAdvDateFrom(filters.from_date || '');
                        setAdvDateTo(filters.to_date || '');
                        setShowAdvanced(false);
                    }}
                />

                {/* Results Section */}
                <View>
                    <Text style={{ ...FONTS.h6, marginBottom: 15, color: COLORS.title }}>
                        {`Contracts (${filteredResults.length})`}
                    </Text>

                    {isLoading ? (
                        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
                    ) : filteredResults.length === 0 ? (
                        <View style={{ alignItems: 'center', marginTop: 20 }}>
                            <Text style={{ ...FONTS.font, color: COLORS.text }}>No contracts found.</Text>
                        </View>
                    ) : (
                        filteredResults.map((item, index) => (
                            <View key={index}>
                                {renderResultItem({ item })}
                            </View>
                        ))
                    )}
                </View>

            </ScrollView>

            {/* Dropdown Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContainer}>
                            <View style={styles.modalHeader}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>{getDropdownTitle()}</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}>
                                    <FeatherIcon name="x" size={24} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={getDropdownData()}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.modalItem}
                                        onPress={() => handleSelectOption(item)}
                                    >
                                        <Text style={{ ...FONTS.font, color: COLORS.text }}>{item.title}</Text>
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Cancel Contract Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={cancelModalVisible}
                onRequestClose={handleCloseCancelModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: COLORS.overlayDark,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 20
                }}>
                    <TouchableWithoutFeedback onPress={handleCloseCancelModal}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>

                    <Animated.View style={{
                        width: '100%',
                        maxWidth: 400,
                        backgroundColor: COLORS.white,
                        borderRadius: 24,
                        padding: 25,
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                        maxHeight: '90%'
                    }}>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* Modal Header */}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>Cancel Contract – {selectedContract?.contract_number || selectedContract?.id}</Text>
                                <TouchableOpacity onPress={handleCloseCancelModal} style={{ height: 36, width: 36, borderRadius: 18, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' }}>
                                    <FeatherIcon name="x" size={20} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>

                            {cancelCheck.status === 'checking' && (
                                <View style={{ paddingVertical: 32, alignItems: 'center', gap: 12 }}>
                                    <ActivityIndicator size="large" color={COLORS.primary} />
                                    <Text style={{ ...FONTS.font, color: COLORS.text, fontWeight: '600' }}>
                                        {cancelCheck.title || 'Verifying Contract...'}
                                    </Text>
                                </View>
                            )}

                            {cancelCheck.status === 'blocked' && (
                                <View style={{ alignItems: 'center', paddingVertical: 14, gap: 12 }}>
                                    <View style={{
                                        width: 58,
                                        height: 58,
                                        borderRadius: 29,
                                        backgroundColor: cancelCheck.bg,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}>
                                        <FeatherIcon name={cancelCheck.icon} size={26} color={cancelCheck.color} />
                                    </View>
                                    <Text style={{ ...FONTS.h6, color: COLORS.title, textAlign: 'center' }}>
                                        {cancelCheck.title}
                                    </Text>
                                    <Text style={{ ...FONTS.fontSm, color: COLORS.text, textAlign: 'center', lineHeight: 20 }}>
                                        {cancelCheck.message}
                                    </Text>
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        onPress={handleCloseCancelModal}
                                        style={{
                                            marginTop: 6,
                                            width: '100%',
                                            backgroundColor: COLORS.primaryLight,
                                            borderWidth: 1,
                                            borderColor: COLORS.primary,
                                            paddingVertical: 11,
                                            borderRadius: 10,
                                            alignItems: 'center',
                                        }}
                                    >
                                        <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600' }}>Close</Text>
                                    </TouchableOpacity>
                                </View>
                            )}

                            {cancelCheck.status === 'allowed' && (
                                <>
                                    {/* Cancellation Reason Text Area */}
                                    <View style={GlobalStyleSheet.inputGroup}>
                                        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                                            <LabelWithIcon icon={<FeatherIcon name="edit-2" size={18} color={COLORS.danger} />} label="Cancellation Reason" />
                                            <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> * :</Text>
                                        </View>
                                        <TextInput
                                            style={[GlobalStyleSheet.formControl, { height: 100, textAlignVertical: 'top', paddingTop: 10 }]}
                                            placeholder="Enter reason for cancellation"
                                            placeholderTextColor={COLORS.label}
                                            multiline={true}
                                            value={cancellationReason}
                                            onChangeText={setCancellationReason}
                                        />
                                    </View>

                                    {/* Footer Buttons */}
                                    <View style={{ flexDirection: 'row', gap: 15, marginTop: 10, justifyContent: 'flex-start' }}>
                                        {/* Submit Button (Blue) */}
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={{
                                                backgroundColor: COLORS.blueButton,
                                                borderRadius: 6,
                                                paddingVertical: 10,
                                                paddingHorizontal: 15,
                                                alignItems: 'center',
                                                flexDirection: 'row',
                                                gap: 8,
                                            }}
                                            onPress={handleSubmitCancellation}
                                            disabled={isCancelling}
                                        >
                                            {isCancelling ? <ActivityIndicator size="small" color={COLORS.white} /> : <FeatherIcon name="check" size={16} color={COLORS.white} />}
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.white }}>{isCancelling ? "Processing..." : "Submit Cancellation"}</Text>
                                        </TouchableOpacity>

                                        {/* Cancel Button (Dark Gray) */}
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={{
                                                backgroundColor: COLORS.redBg,
                                                borderRadius: 6,
                                                paddingVertical: 10,
                                                paddingHorizontal: 15,
                                                alignItems: 'center',
                                                flexDirection: 'row',
                                                gap: 8,
                                            }}
                                            onPress={handleCloseCancelModal}
                                            disabled={isCancelling}
                                        >
                                            <FeatherIcon name="x-circle" size={16} color={COLORS.primary} />
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.primary }}>Cancel</Text>
                                        </TouchableOpacity>
                                    </View>
                                </>
                            )}

                        </ScrollView>
                    </Animated.View>
                </View>
            </Modal>

            {/* Date Picker */}
            {showDatePicker && (
                <DateTimePicker
                    value={pickerDate}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                />
            )}

            {/* Custom Alert Modal */}
            <CustomAlert
                visible={alertVisible}
                title={alertTitle}
                message={alertMessage}
                type={alertType}
                onConfirm={() => {
                    setAlertVisible(false);
                    if (alertConfirmHandler) {
                        alertConfirmHandler();
                    }
                }}
            />

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: SIZES.height * 0.7,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15
    },
    modalItem: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    detailLabel: {
        ...FONTS.font,
        color: COLORS.label,
        marginBottom: 4,
        fontSize: 13,
    },
    detailValue: {
        ...FONTS.font,
        color: COLORS.title,
        fontWeight: '600',
        fontSize: 15,
    }
});

export default CancelContract;
