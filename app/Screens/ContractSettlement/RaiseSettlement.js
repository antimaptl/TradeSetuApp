import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl, Modal, TouchableWithoutFeedback, Animated, Dimensions, Easing, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getContractsForLoadingRequest } from '../../store/slices/contract/allContract/allContractSlice';
import { proposeSettlementRequest, resetProposeSettlement } from '../../store/slices/contract/contractSettlement/contractSettlementSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomAlert from '../../components/Modal/CustomAlert';

const { width, height } = Dimensions.get('window');

// Robust helper to extract commodity details from nested structure
const getContractCommodityInfo = (contract) => {
    const defaultInfo = {
        commodity_name: 'N/A',
        commodity_subcategory_name: 'N/A',
        commodity_variety_name: 'N/A',
        quantity: 0,
        quantity_unit: '',
        price: 0,
        price_unit: 'MT',
        quantity_tolerance: 'N/A'
    };

    if (!contract) return defaultInfo;

    let commodities = [];

    // Parse nested commodityDetails or commodities or commodity_details
    let rawCommodities = contract.commodityDetails || contract.commodities || contract.commodity_details;
    if (typeof rawCommodities === 'string') {
        try {
            commodities = JSON.parse(rawCommodities);
        } catch (e) {
            console.log('Error parsing commodity_details JSON:', e);
        }
    } else if (Array.isArray(rawCommodities)) {
        commodities = rawCommodities;
    }

    if (commodities && commodities.length > 0) {
        const item = commodities[0] || {};
        return {
            commodity_name: item.commodity_name || contract.commodity_name || 'N/A',
            commodity_subcategory_name: item.commodity_subcategory_name || item.subcategory_name || contract.commodity_subcategory_name || 'N/A',
            commodity_variety_name: item.commodity_variety_name || item.variety_name || contract.commodity_variety_name || 'N/A',
            quantity: item.quantity !== undefined && item.quantity !== null ? item.quantity : (contract.quantity || 0),
            quantity_unit: item.quantity_unit || contract.quantity_unit || '',
            price: item.price !== undefined && item.price !== null ? item.price : (contract.price || 0),
            price_unit: item.price_unit || contract.price_unit || 'MT',
            quantity_tolerance: item.quantity_tolerance !== undefined && item.quantity_tolerance !== null ? item.quantity_tolerance : (contract.quantity_tolerance || 'N/A')
        };
    }

    // Fallback to root properties
    return {
        commodity_name: contract.commodity_name || 'N/A',
        commodity_subcategory_name: contract.commodity_subcategory_name || 'N/A',
        commodity_variety_name: contract.commodity_variety_name || 'N/A',
        quantity: contract.quantity || 0,
        quantity_unit: contract.quantity_unit || '',
        price: contract.price || 0,
        price_unit: contract.price_unit || 'MT',
        quantity_tolerance: contract.quantity_tolerance || 'N/A'
    };
};

const RaiseSettlement = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const [searchText, setSearchText] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    // Form Modal state
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);

    // Form Inputs state
    const [settlementType, setSettlementType] = useState('Demand');
    const [showSettlementTypeDropdown, setShowSettlementTypeDropdown] = useState(false);

    const [selectedCommodity, setSelectedCommodity] = useState('');
    const [showCommodityDropdown, setShowCommodityDropdown] = useState(false);

    const [quantityOffered, setQuantityOffered] = useState('');
    const [ratePerUnit, setRatePerUnit] = useState('');

    // Centralized Response Modal state
    const [responseModalVisible, setResponseModalVisible] = useState(false);
    const [isSuccessResponse, setIsSuccessResponse] = useState(true);
    const [apiResponseMsg, setApiResponseMsg] = useState('');

    const slideAnim = React.useRef(new Animated.Value(height)).current;

    // Fetch contracts from Redux state
    const { contractsForLoading: contracts, isLoadingForLoading: isLoading, errorForLoading: error } = useSelector(state => state.allContract);

    const selectedContractInfo = getContractCommodityInfo(selectedContract);

    // Redux API State for Propose Settlement
    const { isSubmitting: isApiSubmitting, submitSuccess, submitError, settlementResponse } = useSelector(state => state.contractSettlement);

    useEffect(() => {
        dispatch(getContractsForLoadingRequest());
    }, [dispatch]);

    useEffect(() => {
        if (contracts) {
            console.log("=== Contracts loaded in RaiseSettlement Screen ===💕💕💕💕💕💕💕💕💕💕");
            console.log(JSON.stringify(contracts, null, 2));
            console.log("==================================================");
        }
    }, [contracts]);

    // Handle Redux Success/Failure API Response
    useEffect(() => {
        if (submitSuccess) {
            setIsSuccessResponse(true);
            const msg = settlementResponse?.message || 'Settlement proposal submitted successfully!';
            setApiResponseMsg(msg);
            setResponseModalVisible(true);
        }
        if (submitError) {
            setIsSuccessResponse(false);
            setApiResponseMsg(typeof submitError === 'string' ? submitError : JSON.stringify(submitError));
            setResponseModalVisible(true);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [submitSuccess, submitError, settlementResponse]);

    const handleCloseResponseModal = () => {
        setResponseModalVisible(false);
        dispatch(resetProposeSettlement());
        if (isSuccessResponse) {
            closeModal();
            navigation.navigate('SettlementRequests');
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getContractsForLoadingRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    const filteredContracts = React.useMemo(() => {
        if (!searchText.trim()) return contracts;
        return contracts.filter(contract => {
            const searchLower = searchText.toLowerCase();
            const commodityInfo = getContractCommodityInfo(contract);
            return (
                (contract.contract_number || '').toLowerCase().includes(searchLower) ||
                (contract.seller_name || '').toLowerCase().includes(searchLower) ||
                (contract.buyer_name || '').toLowerCase().includes(searchLower) ||
                commodityInfo.commodity_name.toLowerCase().includes(searchLower)
            );
        });
    }, [contracts, searchText]);

    const getStatusConfig = (status) => {
        if (!status) return { bg: '#F3F4F8', color: '#9CA3AF', label: 'Unknown' };
        switch (status.toLowerCase()) {
            case "active": return { bg: "#E6F7ED", color: "#00BA88", label: "Active" };
            case "cancellation_requested": return { bg: "#F3F4F8", color: "#6B7280", label: "Cancellation Requested" };
            case "amendment_pending": return { bg: "#FFF7E6", color: "#FFB020", label: "Amendment Pending" };
            case "completed": return { bg: "#EEF2FF", color: "#556EE6", label: "Completed" };
            default: return { bg: "#F3F4F8", color: "#9CA3AF", label: status.replace(/_/g, ' ') };
        }
    };

    const stats = React.useMemo(() => {
        return {
            total: contracts.length,
            filtered: filteredContracts.length
        };
    }, [contracts, filteredContracts]);

    const openModal = (contract) => {
        setSelectedContract(contract);
        setSettlementType('Demand');
        setShowSettlementTypeDropdown(false);

        // Populate prefilled commodity hierarchy option
        const info = getContractCommodityInfo(contract);
        const qtyUnit = info.quantity_unit || 'Metric Ton';
        const subCat = info.commodity_subcategory_name !== 'N/A' ? info.commodity_subcategory_name : 'Brown';
        const variety = info.commodity_variety_name !== 'N/A' ? info.commodity_variety_name : 'Marcona';
        const defaultCommodityPath = `${info.commodity_name} > ${subCat} > ${variety} (${info.quantity || '1'} ${qtyUnit})`;
        setSelectedCommodity(defaultCommodityPath);
        setShowCommodityDropdown(false);

        setQuantityOffered(String(info.quantity || ''));
        setRatePerUnit(String(info.price || ''));

        setModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    };

    const closeModal = () => {
        Animated.timing(slideAnim, {
            toValue: height,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setModalVisible(false);
            setSelectedContract(null);
        });
    };

    // Calculations
    const getCalculatedValues = () => {
        if (!selectedContract) return { gross: 0, final: 0 };
        const price = Number(ratePerUnit) || 0;
        const qty = Number(quantityOffered) || 0;
        const gross = qty * price;
        const final = gross;
        return { gross, final };
    };

    const { gross, final } = getCalculatedValues();

    // Get commodity sub-options from contract
    const commodityOptions = React.useMemo(() => {
        if (!selectedContract) return [];

        let commodities = [];
        let rawCommodities = selectedContract.commodityDetails || selectedContract.commodities || selectedContract.commodity_details;
        if (typeof rawCommodities === 'string') {
            try {
                commodities = JSON.parse(rawCommodities);
            } catch (e) { }
        } else if (Array.isArray(rawCommodities)) {
            commodities = rawCommodities;
        }

        if (commodities && commodities.length > 0) {
            return commodities.map(item => {
                const name = item.commodity_name || selectedContract.commodity_name || 'N/A';
                const subCat = item.commodity_subcategory_name || item.subcategory_name || selectedContract.commodity_subcategory_name || 'N/A';
                const variety = item.commodity_variety_name || item.variety_name || selectedContract.commodity_variety_name || 'N/A';
                const qty = item.quantity !== undefined && item.quantity !== null ? item.quantity : (selectedContract.quantity || 0);
                const qtyUnit = item.quantity_unit || selectedContract.quantity_unit || '';

                return `${name} > ${subCat} > ${variety} (${qty} ${qtyUnit})`;
            });
        }

        const info = getContractCommodityInfo(selectedContract);
        const qtyUnit = info.quantity_unit || 'Metric Ton';
        const name = info.commodity_name || 'Almond Kernel';
        const subCat = info.commodity_subcategory_name !== 'N/A' ? info.commodity_subcategory_name : 'Brown';
        const variety = info.commodity_variety_name !== 'N/A' ? info.commodity_variety_name : 'Marcona';
        return [
            `${name} > ${subCat} > ${variety} (${info.quantity || '1'} ${qtyUnit})`
        ];
    }, [selectedContract]);

    const handleSubmit = () => {
        if (!quantityOffered.trim() || Number(quantityOffered) <= 0) {
            Alert.alert('Validation Error', 'Please enter a valid quantity offered.');
            return;
        }

        const info = getContractCommodityInfo(selectedContract);

        if (Number(quantityOffered) > Number(info.quantity)) {
            Alert.alert('Validation Error', `Quantity offered cannot exceed maximum allowed contract quantity of ${info.quantity} ${info.quantity_unit || ''}.`);
            return;
        }

        if (!ratePerUnit.trim() || Number(ratePerUnit) <= 0) {
            Alert.alert('Validation Error', 'Please enter a valid rate per unit.');
            return;
        }

        // Extract commodity details IDs from selectedContract
        const comms = selectedContract.commodities ||
            selectedContract.commodityDetails ||
            selectedContract.commodity_details ||
            (selectedContract.commodity ? [selectedContract.commodity] : []) ||
            [];
        const commObj = comms[0] || {};

        const categoryId = commObj?.commodity_id || commObj?.category_id || commObj?.commodity_category_id || selectedContract?.commodity_id || 24;
        const subcategoryId = commObj?.commodity_subcategory_id || commObj?.subcategory_id || selectedContract?.commodity_subcategory_id || 24;
        const varietyId = commObj?.commodity_variety_id || commObj?.variety_id || commObj?.variety || selectedContract?.commodity_variety_id || 24;

        // Build Payload matching API structure
        const payload = {
            contract_id: Number(selectedContract.id),
            settlement_type: settlementType,
            commodities: [
                {
                    contract_commodity_detail_id: commObj?.id || commObj?.contract_commodity_detail_id || 0,
                    commodity_category_id: Number(categoryId),
                    commodity_subcategory_id: Number(subcategoryId),
                    commodity_variety_id: Number(varietyId),
                    quantity_offered: Number(quantityOffered),
                    rate: Number(ratePerUnit),
                    amount: Number(ratePerUnit),
                    rate_offered: Number(ratePerUnit),
                    offered_quantity: Number(quantityOffered), // Fallback compatibility
                    offered_rate: Number(ratePerUnit)         // Fallback compatibility
                }
            ]
        };

        console.log("Dispatching Propose Settlement Payload:", JSON.stringify(payload, null, 2));
        dispatch(proposeSettlementRequest(payload));
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Contract Settlement'}
            />
            <ScrollView
                contentContainerStyle={{ paddingBottom: 40 }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            >
                <View style={GlobalStyleSheet.container}>
                    {/* Headline Banner */}
                    <View style={{
                        backgroundColor: COLORS.secondary,
                        borderRadius: 16,
                        padding: 20,
                        marginBottom: 20,
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <View style={{ zIndex: 2 }}>
                            <Text style={{ ...FONTS.h5, color: COLORS.white, fontWeight: '700' }}>Contract Settlement</Text>
                            <Text style={{ ...FONTS.fontSm, color: COLORS.white, opacity: 0.8, marginTop: 4, maxWidth: '80%' }}>
                                Select a contract to raise a settlement proposal
                            </Text>
                            <View style={{ flexDirection: 'row', gap: 10, marginTop: 15 }}>
                                <View style={{ backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.white, fontWeight: '700' }}>{stats.total} Total</Text>
                                </View>
                                {searchText.length > 0 && (
                                    <View style={{ backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.white, fontWeight: '700' }}>{stats.filtered} Match Found</Text>
                                    </View>
                                )}
                            </View>
                        </View>
                        <Feather name="file-text" size={100} color="rgba(255,255,255,0.06)" style={{ position: 'absolute', right: -15, bottom: -15 }} />
                    </View>

                    {/* Search Bar */}
                    <View style={{
                        marginBottom: 18,
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: COLORS.white,
                        paddingHorizontal: 16,
                        borderRadius: 16,
                        height: 52,
                        borderWidth: 1.5,
                        borderColor: '#F0EAF0',
                        shadowColor: COLORS.primary,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.03,
                        shadowRadius: 6,
                        elevation: 3
                    }}>
                        <Feather name="search" size={20} color={COLORS.primary} />
                        <TextInput
                            style={{ ...FONTS.font, flex: 1, marginLeft: 12, color: COLORS.title, fontWeight: '500' }}
                            placeholder="Search by contract no., seller, buyer, commodity..."
                            placeholderTextColor={COLORS.label}
                            value={searchText}
                            onChangeText={setSearchText}
                        />
                    </View>

                    {/* Loading State */}
                    {isLoading && !refreshing && (
                        <View style={{ padding: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Loading contracts...</Text>
                        </View>
                    )}

                    {/* Empty State */}
                    {!isLoading && filteredContracts.length === 0 && (
                        <View style={{ padding: 40, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: '#EAEAEA' }}>
                            <Feather name="folder-minus" size={48} color={COLORS.primary} style={{ opacity: 0.4, marginBottom: 15 }} />
                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16 }}>No Contracts Found</Text>
                            <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginTop: 4, textAlign: 'center' }}>
                                {searchText ? 'Try adjusting your search criteria' : 'No contracts available at this time.'}
                            </Text>
                        </View>
                    )}

                    {/* Contract Card List */}
                    {!isLoading && filteredContracts.map((data, index) => {
                        const contractId = data.contract_number || data.id;
                        const contractDate = data.created_at ? new Date(data.created_at).toLocaleDateString('en-GB') : 'N/A';
                        const sellerName = data.seller_name || 'N/A';
                        const buyerName = data.buyer_name || 'N/A';

                        // Dynamically calculate the commodities list
                        let rawCommodities = data.commodityDetails || data.commodities || data.commodity_details;
                        let commoditiesList = [];
                        if (typeof rawCommodities === 'string') {
                            try {
                                commoditiesList = JSON.parse(rawCommodities);
                            } catch (e) { }
                        } else if (Array.isArray(rawCommodities)) {
                            commoditiesList = rawCommodities;
                        }
                        const commodityCount = commoditiesList.length > 0 ? commoditiesList.length : 1;

                        const loadings = data.loadings || [];
                        const loadingCount = loadings.length;

                        return (
                            <View
                                key={index}
                                style={{
                                    backgroundColor: COLORS.white,
                                    borderRadius: 20,
                                    marginBottom: 16,
                                    padding: 16,
                                    borderWidth: 1.5,
                                    borderColor: '#F0EAF0',
                                    borderLeftWidth: 5,
                                    borderLeftColor: '#00BA88',
                                    shadowColor: COLORS.primary,
                                    shadowOffset: { width: 0, height: 6 },
                                    shadowOpacity: 0.02,
                                    shadowRadius: 8,
                                    elevation: 2
                                }}
                            >
                                {/* Top Header Info */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <View style={{
                                            backgroundColor: '#E6F7ED',
                                            height: 36,
                                            width: 36,
                                            borderRadius: 10,
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            marginRight: 10
                                        }}>
                                            <Feather name="file-text" size={18} color="#00BA88" />
                                        </View>
                                        <View>
                                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{contractId}</Text>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                                                <Feather name="calendar" size={11} color={COLORS.label} style={{ marginRight: 4 }} />
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 11 }}>{contractDate}</Text>
                                            </View>
                                        </View>
                                    </View>
                                    <View style={{ backgroundColor: getStatusConfig(data.status).bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: getStatusConfig(data.status).color + '40' }}>
                                        <Text style={{ ...FONTS.fontXs, color: getStatusConfig(data.status).color, fontWeight: '700', fontSize: 10, textTransform: 'capitalize' }}>{getStatusConfig(data.status).label}</Text>
                                    </View>
                                </View>

                                {/* Seller to Buyer Connection */}
                                <View style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    backgroundColor: '#FAFAFA',
                                    padding: 12,
                                    borderRadius: 12,
                                    marginBottom: 12
                                }}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 10, textTransform: 'uppercase' }}>Seller</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginTop: 2 }} numberOfLines={1}>{sellerName}</Text>
                                    </View>
                                    <View style={{ paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center' }}>
                                        <Feather name="arrow-right" size={16} color={COLORS.label} />
                                    </View>
                                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 10, textTransform: 'uppercase' }}>Buyer</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginTop: 2 }} numberOfLines={1}>{buyerName}</Text>
                                    </View>
                                </View>

                                {/* Commodity List (Stacked) */}
                                <View style={{ flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                                    {commoditiesList.map((c, ci) => {
                                        const qty = parseFloat(c.quantity ?? c.qty ?? 0);
                                        const unit = c.quantity_unit || '';
                                        const qtyText = qty > 0 ? (qty % 1 === 0 ? qty.toLocaleString('en-IN') : qty.toLocaleString('en-IN', { maximumFractionDigits: 3 })) + (unit ? ` ${unit}` : '') : '';
                                        const price = parseFloat(c.price || 0);
                                        const priceText = price ? `₹${price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}${c.price_unit ? `/${c.price_unit}` : ''}` : '';
                                        
                                        return (
                                            <View key={ci} style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                backgroundColor: '#F3F4F8',
                                                paddingHorizontal: 12,
                                                paddingVertical: 6,
                                                borderRadius: 20,
                                                borderWidth: 1,
                                                borderColor: '#E9ECEF',
                                                alignSelf: 'flex-start'
                                            }}>
                                                <Feather name="box" size={12} color="#556EE6" style={{ marginRight: 6 }} />
                                                <Text style={{ ...FONTS.fontXs, color: '#556EE6', fontWeight: '600' }}>
                                                    {c.commodity_name || 'Commodity'}
                                                    {qtyText ? <Text style={{ color: '#374151', fontWeight: '500' }}>  •  {qtyText}</Text> : null}
                                                    {priceText ? <Text style={{ color: '#374151', fontWeight: '500' }}>  •  {priceText}</Text> : null}
                                                </Text>
                                            </View>
                                        );
                                    })}
                                </View>

                                {/* Divider */}
                                <View style={{ height: 1, backgroundColor: '#F0EAF0', marginBottom: 12 }} />

                                {/* Action Buttons */}
                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    <View style={{
                                        backgroundColor: loadingCount ? '#E6F7ED' : '#F3F4F6',
                                        paddingHorizontal: 12,
                                        borderRadius: 10,
                                        borderWidth: 1,
                                        borderColor: loadingCount ? '#00BA8840' : '#EAEAEA',
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: 4
                                    }}>
                                        <Feather name="truck" size={13} color={loadingCount ? '#00BA88' : COLORS.text} />
                                        <Text style={{ ...FONTS.fontXs, color: loadingCount ? '#00BA88' : COLORS.text, fontWeight: '600', fontSize: 11 }}>
                                            {loadingCount ? `${loadingCount} Loading${loadingCount !== 1 ? 's' : ''}` : 'No Loading'}
                                        </Text>
                                    </View>

                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        onPress={() => navigation.navigate('ContractDetails', { contractId: data.id || data.contract_id })}
                                        style={{
                                            borderWidth: 1.5,
                                            borderColor: COLORS.primary,
                                            paddingVertical: 8,
                                            paddingHorizontal: 14,
                                            borderRadius: 10,
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 4
                                        }}
                                    >
                                        <Feather name="eye" size={14} color={COLORS.primary} />
                                        <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: COLORS.primary }}>View</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        onPress={() => openModal(data)}
                                        style={{
                                            flex: 1,
                                            backgroundColor: COLORS.primary,
                                            paddingVertical: 8,
                                            borderRadius: 10,
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 6,
                                            shadowColor: COLORS.primary,
                                            shadowOffset: { width: 0, height: 4 },
                                            shadowOpacity: 0.15,
                                            shadowRadius: 5,
                                            elevation: 3
                                        }}
                                    >
                                        <Feather name="check-circle" size={14} color={COLORS.white} />
                                        <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: COLORS.white }}>Raise Settlement</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        );
                    })}
                </View>
            </ScrollView>

            {/* Raise Settlement Form Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={closeModal}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1 }}
                >
                    <View style={{
                        flex: 1,
                        backgroundColor: 'rgba(0,0,0,0.6)',
                        justifyContent: 'flex-end'
                    }}>
                        <TouchableWithoutFeedback onPress={closeModal}>
                            <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                        </TouchableWithoutFeedback>

                        <Animated.View style={{
                            width: '100%',
                            backgroundColor: COLORS.white,
                            borderTopLeftRadius: 28,
                            borderTopRightRadius: 28,
                            padding: 20,
                            maxHeight: height * 0.9,
                            transform: [{ translateY: slideAnim }],
                            shadowColor: "#000",
                            shadowOffset: { width: 0, height: -10 },
                            shadowOpacity: 0.15,
                            shadowRadius: 10,
                            elevation: 10,
                        }}>
                            {selectedContract && (
                                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                                    {/* Modal Header */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                            <View style={{
                                                height: 48,
                                                width: 48,
                                                borderRadius: 12,
                                                backgroundColor: '#FFF2EB',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 12,
                                            }}>
                                                <Feather name="file-text" size={24} color="#FF9063" />
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={{ ...FONTS.h5, color: COLORS.title, fontSize: 16, fontWeight: '700' }}>
                                                    Raise Settlement Proposal
                                                </Text>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginTop: 1 }}>
                                                    Contract: {selectedContract.contract_number || selectedContract.id}
                                                </Text>
                                            </View>
                                        </View>
                                        <TouchableOpacity
                                            onPress={closeModal}
                                            style={{
                                                height: 32,
                                                width: 32,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                backgroundColor: '#F3F4F6',
                                                borderRadius: 16
                                            }}
                                        >
                                            <Feather name="x" size={18} color={COLORS.title} />
                                        </TouchableOpacity>
                                    </View>

                                    <View style={{ height: 1.5, backgroundColor: '#E3E3E3', marginBottom: 18 }} />

                                    {/* Sub-header Card: SELLER, BUYER, TOTAL COMMODITIES */}
                                    <View style={{
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                        backgroundColor: '#FAFAFA',
                                        borderWidth: 1,
                                        borderColor: '#EAEAEA',
                                        borderRadius: 12,
                                        padding: 12,
                                        marginBottom: 18
                                    }}>
                                        <View style={{ flex: 1.2 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Seller</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginTop: 2 }}>
                                                {selectedContract.seller_name || 'N/A'}
                                            </Text>
                                        </View>
                                        <View style={{ flex: 1.5 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Buyer</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginTop: 2 }} numberOfLines={1}>
                                                {selectedContract.buyer_name || 'N/A'}
                                            </Text>
                                        </View>
                                        <View style={{ flex: 1.2, alignItems: 'flex-end' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Total Commodities</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginTop: 2 }}>1</Text>
                                        </View>
                                    </View>

                                    {/* Settlement Type Box */}
                                    <View style={{
                                        backgroundColor: COLORS.white,
                                        borderWidth: 1.2,
                                        borderColor: '#F0EAF0',
                                        borderRadius: 14,
                                        padding: 15,
                                        marginBottom: 18,
                                        ...GlobalStyleSheet.shadow,
                                        elevation: 1.5
                                    }}>
                                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '700', marginBottom: 8 }}>
                                            Settlement Type <Text style={{ color: COLORS.danger }}>*</Text>
                                        </Text>

                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            onPress={() => setShowSettlementTypeDropdown(!showSettlementTypeDropdown)}
                                            style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                borderWidth: 1.5,
                                                borderColor: COLORS.borderColor,
                                                borderRadius: 10,
                                                height: 48,
                                                paddingHorizontal: 15,
                                                backgroundColor: COLORS.input
                                            }}
                                        >
                                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{settlementType}</Text>
                                            <Feather name={showSettlementTypeDropdown ? "chevron-up" : "chevron-down"} size={18} color={COLORS.text} />
                                        </TouchableOpacity>

                                        {showSettlementTypeDropdown && (
                                            <View style={{
                                                marginTop: 6,
                                                borderWidth: 1,
                                                borderColor: COLORS.borderColor,
                                                borderRadius: 10,
                                                backgroundColor: COLORS.white,
                                                overflow: 'hidden',
                                                zIndex: 10
                                            }}>
                                                {['Demand', 'Pay'].map((type) => (
                                                    <TouchableOpacity
                                                        key={type}
                                                        onPress={() => {
                                                            setSettlementType(type);
                                                            setShowSettlementTypeDropdown(false);
                                                        }}
                                                        style={{
                                                            paddingVertical: 12,
                                                            paddingHorizontal: 15,
                                                            borderBottomWidth: 1,
                                                            borderBottomColor: '#F5F5F5',
                                                            backgroundColor: settlementType === type ? COLORS.primaryLight : COLORS.white
                                                        }}
                                                    >
                                                        <Text style={{ ...FONTS.font, color: settlementType === type ? COLORS.primary : COLORS.title, fontWeight: settlementType === type ? '700' : '500' }}>
                                                            {type}
                                                        </Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        )}

                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginTop: 8 }}>
                                            This will be submitted as <Text style={{ fontWeight: '700', color: COLORS.title }}>{settlementType}</Text> in settlement request.
                                        </Text>
                                    </View>

                                    {/* Commodity 1 Card Container */}
                                    <View style={{
                                        backgroundColor: COLORS.white,
                                        borderWidth: 1.2,
                                        borderColor: '#F0EAF0',
                                        borderRadius: 14,
                                        padding: 15,
                                        marginBottom: 18,
                                        ...GlobalStyleSheet.shadow,
                                        elevation: 1.5
                                    }}>
                                        <Text style={{ ...FONTS.fontBold, color: COLORS.secondary, fontSize: 13, textTransform: 'uppercase', marginBottom: 12 }}>
                                            Commodity 1
                                        </Text>

                                        {/* Select Commodity Field */}
                                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '700', marginBottom: 8 }}>
                                            Select Commodity <Text style={{ color: COLORS.danger }}>*</Text>
                                        </Text>

                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            onPress={() => setShowCommodityDropdown(!showCommodityDropdown)}
                                            style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                borderWidth: 1.5,
                                                borderColor: COLORS.borderColor,
                                                borderRadius: 10,
                                                minHeight: 48,
                                                paddingVertical: 8,
                                                paddingHorizontal: 15,
                                                backgroundColor: COLORS.input
                                            }}
                                        >
                                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', flex: 1 }} numberOfLines={1}>
                                                {selectedCommodity}
                                            </Text>
                                            <Feather name={showCommodityDropdown ? "chevron-up" : "chevron-down"} size={18} color={COLORS.text} style={{ marginLeft: 8 }} />
                                        </TouchableOpacity>

                                        {showCommodityDropdown && (
                                            <View style={{
                                                marginTop: 6,
                                                borderWidth: 1,
                                                borderColor: COLORS.borderColor,
                                                borderRadius: 10,
                                                backgroundColor: COLORS.white,
                                                overflow: 'hidden',
                                                zIndex: 10
                                            }}>
                                                {commodityOptions.map((option, idx) => (
                                                    <TouchableOpacity
                                                        key={idx}
                                                        onPress={() => {
                                                            setSelectedCommodity(option);
                                                            setShowCommodityDropdown(false);
                                                        }}
                                                        style={{
                                                            paddingVertical: 12,
                                                            paddingHorizontal: 15,
                                                            borderBottomWidth: 1,
                                                            borderBottomColor: '#F5F5F5',
                                                            backgroundColor: selectedCommodity === option ? COLORS.primaryLight : COLORS.white
                                                        }}
                                                    >
                                                        <Text style={{ ...FONTS.font, color: selectedCommodity === option ? COLORS.primary : COLORS.title, fontWeight: selectedCommodity === option ? '700' : '500' }}>
                                                            {option}
                                                        </Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        )}

                                        {/* App Styled Info Banner */}
                                        <View style={{
                                            backgroundColor: '#EBF2FC',
                                            borderWidth: 1,
                                            borderColor: '#D0E1F9',
                                            borderRadius: 12,
                                            padding: 12,
                                            marginTop: 15,
                                            gap: 6
                                        }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                <Feather name="info" size={15} color="#1A73E8" style={{ marginRight: 8, marginTop: 1 }} />
                                                <Text style={{ ...FONTS.fontXs, color: '#1A73E8', fontWeight: '600', flex: 1, lineHeight: 16 }}>
                                                    Contract Qty: <Text style={{ fontWeight: '800' }}>{selectedContractInfo.quantity} {selectedContractInfo.quantity_unit || 'Metric Ton'}</Text>   •   Max Allowed: <Text style={{ fontWeight: '800' }}>{selectedContractInfo.quantity} {selectedContractInfo.quantity_unit || 'Metric Ton'}</Text>   •   Contract Rate: <Text style={{ fontWeight: '800' }}>₹{selectedContractInfo.price}/{selectedContractInfo.price_unit || 'Litre'}</Text>
                                                </Text>
                                            </View>
                                            <Text style={{ ...FONTS.fontXs, color: '#1A73E8', fontWeight: '800', marginLeft: 23 }}>
                                                {selectedContractInfo.commodity_name} &gt; {selectedContractInfo.commodity_subcategory_name !== 'N/A' ? selectedContractInfo.commodity_subcategory_name : 'Brown'} &gt; {selectedContractInfo.commodity_variety_name !== 'N/A' ? selectedContractInfo.commodity_variety_name : 'Marcona'}
                                            </Text>
                                        </View>

                                        {/* Quantity and Rate Input Fields Row */}
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 15, marginTop: 15 }}>
                                            <View style={{ flex: 1 }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.title, fontWeight: '700', marginBottom: 6 }}>
                                                    Quantity Offered <Text style={{ color: COLORS.danger }}>*</Text>
                                                </Text>
                                                <View style={{
                                                    backgroundColor: COLORS.input,
                                                    borderWidth: 1.5,
                                                    borderColor: COLORS.borderColor,
                                                    borderRadius: 10,
                                                    height: 48,
                                                    paddingHorizontal: 12,
                                                    justifyContent: 'center'
                                                }}>
                                                    <TextInput
                                                        keyboardType="numeric"
                                                        placeholder="Enter quantity"
                                                        placeholderTextColor="rgba(0,0,0,0.3)"
                                                        style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', padding: 0 }}
                                                        value={quantityOffered}
                                                        onChangeText={setQuantityOffered}
                                                    />
                                                </View>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 10, marginTop: 4 }}>
                                                    Unit: {selectedContractInfo.quantity_unit || 'Metric Ton'}
                                                </Text>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 10 }}>
                                                    Max offer: {selectedContractInfo.quantity || '1'} {selectedContractInfo.quantity_unit || 'Metric Ton'}
                                                </Text>
                                            </View>

                                            <View style={{ flex: 1 }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.title, fontWeight: '700', marginBottom: 6 }}>
                                                    Rate per Unit (₹) <Text style={{ color: COLORS.danger }}>*</Text>
                                                </Text>
                                                <View style={{
                                                    backgroundColor: COLORS.input,
                                                    borderWidth: 1.5,
                                                    borderColor: COLORS.borderColor,
                                                    borderRadius: 10,
                                                    height: 48,
                                                    paddingHorizontal: 12,
                                                    justifyContent: 'center'
                                                }}>
                                                    <TextInput
                                                        keyboardType="numeric"
                                                        placeholder="e.g. 2500.00"
                                                        placeholderTextColor="rgba(0,0,0,0.3)"
                                                        style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', padding: 0 }}
                                                        value={ratePerUnit}
                                                        onChangeText={setRatePerUnit}
                                                    />
                                                </View>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 10, marginTop: 4 }}>
                                                    Rate Unit: {selectedContractInfo.price_unit || 'Litre'}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>

                                    {/* Estimated Total Settlement Value Card */}
                                    {Number(quantityOffered) > 0 && Number(ratePerUnit) > 0 && (
                                        <View style={{
                                            backgroundColor: '#FFF9F2',
                                            borderWidth: 1.2,
                                            borderColor: '#FFE5C2',
                                            borderRadius: 14,
                                            padding: 16,
                                            marginBottom: 15,
                                            flexDirection: 'row',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            shadowColor: '#000',
                                            shadowOffset: { width: 0, height: 4 },
                                            shadowOpacity: 0.03,
                                            shadowRadius: 5,
                                            elevation: 1
                                        }}>
                                            <View style={{ flex: 1 }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#FF8000', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 10 }}>
                                                    Estimated Total Settlement Value
                                                </Text>
                                                <Text style={{ ...FONTS.h4, color: '#FF8000', fontWeight: '900', fontSize: 22, marginTop: 4 }}>
                                                    ₹{gross.toLocaleString('en-IN')}
                                                </Text>
                                            </View>
                                            <View style={{
                                                backgroundColor: '#FFE5C2',
                                                height: 40,
                                                width: 40,
                                                borderRadius: 10,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginLeft: 15
                                            }}>
                                                <Feather name="calculator" size={20} color="#FF8000" />
                                            </View>
                                        </View>
                                    )}

                                    {/* Locked Notice */}
                                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 12, paddingHorizontal: 10, gap: 8 }}>
                                        <Feather name="lock" size={13} color={COLORS.text} style={{ opacity: 0.8 }} />
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.8, textAlign: 'center', lineHeight: 14 }}>
                                            Offered quantities will be locked until the settlement is accepted or cancelled.
                                        </Text>
                                    </View>

                                    {/* Modal Footer Actions */}
                                    <View style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
                                        <TouchableOpacity
                                            onPress={closeModal}
                                            style={{
                                                flex: 1,
                                                paddingVertical: 12,
                                                borderRadius: 10,
                                                backgroundColor: COLORS.white,
                                                borderWidth: 1.5,
                                                borderColor: COLORS.borderColor,
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                        >
                                            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.text }}>Cancel</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={handleSubmit}
                                            disabled={isApiSubmitting}
                                            style={{
                                                flex: 1.8,
                                                backgroundColor: COLORS.primary,
                                                paddingVertical: 12,
                                                borderRadius: 10,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexDirection: 'row',
                                                gap: 6,
                                                shadowColor: COLORS.primary,
                                                shadowOffset: { width: 0, height: 4 },
                                                shadowOpacity: 0.2,
                                                shadowRadius: 5,
                                                elevation: 4
                                            }}
                                        >
                                            {isApiSubmitting ? (
                                                <ActivityIndicator size="small" color={COLORS.white} />
                                            ) : (
                                                <>
                                                    <Feather name="arrow-right-circle" size={16} color={COLORS.white} />
                                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white }}>Submit Proposal</Text>
                                                </>
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                </ScrollView>
                            )}
                        </Animated.View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            {/* Centralized API Response Pop Modal */}
            <CustomAlert
                visible={responseModalVisible}
                isSuccess={isSuccessResponse}
                message={apiResponseMsg}
                onClose={handleCloseResponseModal}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({});

export default RaiseSettlement;
