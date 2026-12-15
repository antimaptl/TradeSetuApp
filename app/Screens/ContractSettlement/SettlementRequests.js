import React, { useState, useRef, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl, Modal, TouchableWithoutFeedback, Animated, Dimensions, Easing, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getAllContractsRequest } from '../../store/slices/contract/allContract/allContractSlice';
import {
    getSettlementRequestsRequest,
    respondSettlementRequest,
    cancelSettlementRequest,
    resetRespondCancelStatus
} from '../../store/slices/contract/contractSettlement/contractSettlementSlice';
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

const DetailItem = ({ label, value, fullWidth = false }) => {
    return (
        <View style={{ marginBottom: 16, width: fullWidth ? '100%' : '48%', zIndex: 1 }}>
            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4, opacity: 0.7 }}>{label}</Text>
            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{value}</Text>
        </View>
    );
};

const SettlementRequests = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const [searchText, setSearchText] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [selectedStatusFilter, setSelectedStatusFilter] = useState('All');

    // Modal state
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Popups state for action buttons
    const [acceptModalVisible, setAcceptModalVisible] = useState(false);
    const [counterModalVisible, setCounterModalVisible] = useState(false);
    const [cancelModalVisible, setCancelModalVisible] = useState(false);
    const [counterRate, setCounterRate] = useState('');

    // Centralized Response Modal state
    const [responseModalVisible, setResponseModalVisible] = useState(false);
    const [isSuccessResponse, setIsSuccessResponse] = useState(true);
    const [apiResponseMsg, setApiResponseMsg] = useState('');

    // Redux state
    const { contracts, isLoading, error } = useSelector(state => state.allContract);
    const {
        requests,
        isLoadingRequests,
        requestsError,
        isResponding,
        respondSuccess,
        respondError,
        isCancelling,
        cancelSuccess,
        cancelError
    } = useSelector(state => state.contractSettlement);

    const isPageLoading = isLoading || isLoadingRequests;

    useEffect(() => {
        dispatch(getAllContractsRequest());
        dispatch(getSettlementRequestsRequest());
    }, [dispatch]);

    useEffect(() => {
        if (respondSuccess) {
            setIsSuccessResponse(true);
            setApiResponseMsg('Settlement proposal updated successfully.');
            setResponseModalVisible(true);
            setAcceptModalVisible(false);
            setCounterModalVisible(false);
            closeModal();
            dispatch(resetRespondCancelStatus());
        }
        if (respondError) {
            setIsSuccessResponse(false);
            setApiResponseMsg(typeof respondError === 'string' ? respondError : JSON.stringify(respondError));
            setResponseModalVisible(true);
            dispatch(resetRespondCancelStatus());
        }
    }, [respondSuccess, respondError, closeModal, dispatch]);

    useEffect(() => {
        if (cancelSuccess) {
            setIsSuccessResponse(true);
            setApiResponseMsg('Settlement proposal cancelled successfully.');
            setResponseModalVisible(true);
            setCancelModalVisible(false);
            closeModal();
            dispatch(resetRespondCancelStatus());
        }
        if (cancelError) {
            setIsSuccessResponse(false);
            setApiResponseMsg(typeof cancelError === 'string' ? cancelError : JSON.stringify(cancelError));
            setResponseModalVisible(true);
            dispatch(resetRespondCancelStatus());
        }
    }, [cancelSuccess, cancelError, closeModal, dispatch]);

    const onRefresh = async () => {
        setRefreshing(true);
        dispatch(getAllContractsRequest());
        dispatch(getSettlementRequestsRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Generate Mock requests and merge with Custom User requests and API requests
    const settleRequests = useMemo(() => {
        // 1. Map actual API requests
        const apiMapped = (requests || []).map(r => {
            const contract = r.contract || {};
            const sellerName = contract.seller?.entity_name || "N/A";
            const buyerName = contract.buyer?.entity_name || "N/A";

            // Find matching contract in Redux contracts list to get original contract quantity
            const matchingContract = (contracts || []).find(c => c.id === r.contract_id);
            let contractQtyStr = "N/A";
            if (matchingContract) {
                const contractInfo = getContractCommodityInfo(matchingContract);
                contractQtyStr = `${contractInfo.quantity} ${contractInfo.quantity_unit || 'MT'}`;
            }

            // Extract commodity details
            const apiComm = r.commodities?.[0] || {};
            const categoryName = apiComm.category?.category_name || "N/A";
            const qtyUnit = apiComm.quantity_unit || 'MT';
            const baseQty = Number(apiComm.quantity_offered) || 0;

            if (contractQtyStr === "N/A") {
                contractQtyStr = `${baseQty} ${qtyUnit}`;
            }

            // Extract proposal details
            const latestProposal = r.proposals?.[r.proposals.length - 1] || {};
            const rate = Number(latestProposal.commodities?.[0]?.rate) || 0;
            const totalAmount = Number(latestProposal.total_amount) || (baseQty * rate);
            const finalAmount = r.final_total_amount !== null && r.final_total_amount !== undefined ? Number(r.final_total_amount) : totalAmount;

            // Map status
            let formattedStatus = "Pending Settlement";
            if (r.status === "accepted" || r.status === "settled" || r.status === "approved") {
                formattedStatus = "Settled";
            } else if (r.status === "rejected" || r.status === "cancelled") {
                formattedStatus = "Rejected";
            } else if (r.status === "pending") {
                formattedStatus = "Pending Settlement";
            }

            return {
                id: contract.contract_number || `CT-2026-0${contract.id || r.contract_id}`,
                dbId: r.id,
                contractId: contract.contract_number || `CT-2026-0${contract.id || r.contract_id}`,
                seller: sellerName,
                buyer: buyerName,
                commodity: categoryName,
                status: formattedStatus,
                contractQty: contractQtyStr,
                deliveredQty: `${baseQty} ${qtyUnit}`,
                grossPayout: `₹${totalAmount.toLocaleString('en-IN')}`,
                qualityDeductions: `₹0`,
                finalPayout: `₹${finalAmount.toLocaleString('en-IN')}`,
                remarks: `Settlement Type: ${r.settlement_type || 'Demand'}. Initiated by: ${r.initiating_party_role || 'seller'}.`,
                date: r.created_at ? new Date(r.created_at).toLocaleDateString('en-GB') : "19/06/2026",
                isUserSubmitted: false,
                // Extra fields for modal detail panel
                rawCommodities: r.commodities || [],
                rawProposals: r.proposals || [],
                settlementType: r.settlement_type || 'Demand',
                payableBy: r.payable_by || 'buyer',
                initiatedByCompany: r.initiatingCompany?.name || 'N/A',
                initiatedByRole: r.initiating_party_role || 'seller',
                rawStatus: r.status || 'pending',
                createdTime: r.created_at ? new Date(r.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : "11:47 pm",
                createdDate: r.created_at ? new Date(r.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : "19 Jun 2026",
            };
        });
        
        return apiMapped;
    }, [contracts, requests]);

    const filteredRequests = useMemo(() => {
        return settleRequests.filter(item => {
            if (selectedStatusFilter !== 'All' && item.status !== selectedStatusFilter) {
                return false;
            }
            return (
                item.id.toLowerCase().includes(searchText.toLowerCase()) ||
                item.contractId.toLowerCase().includes(searchText.toLowerCase()) ||
                item.seller.toLowerCase().includes(searchText.toLowerCase()) ||
                item.buyer.toLowerCase().includes(searchText.toLowerCase()) ||
                item.commodity.toLowerCase().includes(searchText.toLowerCase())
            );
        });
    }, [settleRequests, searchText, selectedStatusFilter]);

    const stats = useMemo(() => {
        const total = settleRequests.length;
        const pending = settleRequests.filter(r => r.status === "Pending Settlement").length;
        const settled = settleRequests.filter(r => r.status === "Settled").length;
        const rejected = settleRequests.filter(r => r.status === "Rejected").length;
        return { total, pending, settled, rejected };
    }, [settleRequests]);

    const openModal = (request) => {
        setSelectedRequest(request);
        setModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    };

    const closeModal = React.useCallback(() => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setModalVisible(false);
            setSelectedRequest(null);
        });
    }, [slideAnim]);

    const openCounterModal = () => {
        if (selectedRequest) {
            const comm = selectedRequest.rawCommodities?.[0] || {};
            const proposalComm = selectedRequest.rawProposals?.[0]?.commodities?.[0] || {};
            const currentRate = proposalComm.rate || comm.rate || (selectedRequest.finalPayout.replace(/[^\d]/g, '')) || '0';
            setCounterRate(Number(currentRate).toFixed(2));
            setCounterModalVisible(true);
        }
    };

    const confirmApproveSettlement = async (request) => {
        if (request && request.dbId) {
            dispatch(respondSettlementRequest({
                id: request.dbId,
                data: { action: 'accept' }
            }));
            return;
        }
        try {
            const updatedRequest = { ...request, status: 'Settled', rawStatus: 'accepted' };
            // Fallback removed as app is now fully API dependent

            setSelectedRequest(updatedRequest);
            setAcceptModalVisible(false);
            closeModal();
            setIsSuccessResponse(true);
            setApiResponseMsg('Settlement proposal approved successfully.');
            setResponseModalVisible(true);
        } catch (err) {
            setIsSuccessResponse(false);
            setApiResponseMsg('Failed to approve settlement.');
            setResponseModalVisible(true);
        }
    };

    const handleApproveRequest = async (request) => {
        Alert.alert(
            'Approve Settlement',
            'Are you sure you want to approve this settlement proposal?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Approve',
                    onPress: async () => {
                        if (request && request.dbId) {
                            dispatch(respondSettlementRequest({
                                id: request.dbId,
                                data: { action: 'accept' }
                            }));
                            return;
                        }
                        try {
                            // Fallback removed as app is now fully API dependent

                            closeModal();
                            setIsSuccessResponse(true);
                            setApiResponseMsg('Settlement proposal approved successfully.');
                            setResponseModalVisible(true);
                        } catch (err) {
                            setIsSuccessResponse(false);
                            setApiResponseMsg('Failed to approve settlement.');
                            setResponseModalVisible(true);
                        }
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Settlement Requests'}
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
                    <View style={{ marginVertical: 8 }}>
                        <Text style={{ ...FONTS.h4, color: COLORS.title, fontWeight: '700' }}>Settlement Requests</Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginTop: 2 }}>
                            Review final weights, quality deductions, and release payouts.
                        </Text>
                    </View>

                    {/* Stats Dashboard */}
                    <View style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        marginVertical: 18,
                        gap: 8
                    }}>
                        {[
                            { label: "Total Proposals", val: stats.total, color: COLORS.primary, bg: COLORS.primaryLight, filter: 'All' },
                            { label: "Pending", val: stats.pending, color: '#FFB020', bg: '#FFF7E6', filter: 'Pending Settlement' },
                            { label: "Settled", val: stats.settled, color: '#00BA88', bg: '#E6F7ED', filter: 'Settled' },
                            { label: "Rejected", val: stats.rejected, color: COLORS.danger, bg: '#FFF0F5', filter: 'Rejected' }
                        ].map((stat, i) => {
                            const isActive = selectedStatusFilter === stat.filter;
                            return (
                                <TouchableOpacity
                                    key={i}
                                    activeOpacity={0.8}
                                    onPress={() => setSelectedStatusFilter(stat.filter)}
                                    style={{
                                        flex: 1,
                                        backgroundColor: stat.bg,
                                        borderRadius: 14,
                                        padding: 12,
                                        alignItems: 'center',
                                        borderWidth: isActive ? 2 : 1,
                                        borderColor: isActive ? stat.color : 'rgba(0,0,0,0.03)',
                                        shadowColor: stat.color,
                                        shadowOffset: { width: 0, height: isActive ? 4 : 0 },
                                        shadowOpacity: isActive ? 0.1 : 0,
                                        shadowRadius: 4,
                                        elevation: isActive ? 3 : 0
                                    }}
                                >
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 9, fontWeight: '700', textTransform: 'uppercase', textAlign: 'center' }}>{stat.label}</Text>
                                    <Text style={{ ...FONTS.h5, color: stat.color, fontWeight: '800', marginTop: 4 }}>{stat.val}</Text>
                                </TouchableOpacity>
                            );
                        })}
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
                            placeholder="Search by ID, Contract, Seller, Buyer..."
                            placeholderTextColor={COLORS.label}
                            value={searchText}
                            onChangeText={setSearchText}
                        />
                    </View>

                    {/* List Content */}
                    {isPageLoading && !refreshing ? (
                        <View style={{ padding: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 15 }}>Loading requests...</Text>
                        </View>
                    ) : filteredRequests.length === 0 ? (
                        <View style={{ padding: 40, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 20, borderWidth: 1, borderColor: '#F0EAF0', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 2 }}>
                            <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#FFF5F8', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                                <Feather name="file-text" size={32} color={COLORS.primary} />
                            </View>
                            <Text style={{ ...FONTS.h5, color: COLORS.title, fontWeight: '700', marginBottom: 6 }}>No Settlements Found</Text>
                            <Text style={{ ...FONTS.fontSm, color: COLORS.text, textAlign: 'center', paddingHorizontal: 20, lineHeight: 20, marginBottom: 24 }}>
                                {searchText || selectedStatusFilter !== 'All' 
                                    ? 'No settlement proposals match your current search or filters.' 
                                    : 'You don\'t have any settlement requests right now. Create a new settlement to get started.'}
                            </Text>
                            {(!searchText && selectedStatusFilter === 'All') && (
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={() => navigation.navigate('RaiseSettlement')}
                                    style={{
                                        backgroundColor: COLORS.primary,
                                        paddingHorizontal: 24,
                                        paddingVertical: 12,
                                        borderRadius: 12,
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        gap: 8,
                                        shadowColor: COLORS.primary,
                                        shadowOffset: { width: 0, height: 4 },
                                        shadowOpacity: 0.3,
                                        shadowRadius: 8,
                                        elevation: 5
                                    }}
                                >
                                    <Feather name="plus-circle" size={18} color={COLORS.white} />
                                    <Text style={{ ...FONTS.font, color: COLORS.white, fontWeight: '700' }}>Raise Settlement</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    ) : (
                        filteredRequests.map((req) => {
                            const isPending = req.status === "Pending Settlement";
                            const isSettled = req.status === "Settled";
                            const badgeBg = isPending ? '#FFF7E6' : (isSettled ? '#E6F7ED' : '#FFF0F5');
                            const badgeColor = isPending ? '#FFB020' : (isSettled ? '#00BA88' : COLORS.danger);

                            return (
                                <View key={req.id} style={{
                                    backgroundColor: COLORS.white,
                                    borderRadius: 20,
                                    marginBottom: 16,
                                    padding: 16,
                                    borderWidth: 1.5,
                                    borderColor: '#F0EAF0',
                                    shadowColor: COLORS.primary,
                                    shadowOffset: { width: 0, height: 6 },
                                    shadowOpacity: 0.02,
                                    shadowRadius: 8,
                                    elevation: 2
                                }}>
                                    {/* Proposal Header */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                        <View>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                                <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 15 }}>{req.contractId}</Text>
                                                {req.isUserSubmitted && (
                                                    <View style={{ backgroundColor: '#EAEFFF', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.info, fontSize: 9, fontWeight: '700' }}>New</Text>
                                                    </View>
                                                )}
                                            </View>
                                        </View>
                                        <View style={{
                                            backgroundColor: badgeBg,
                                            paddingHorizontal: 12,
                                            paddingVertical: 5,
                                            borderRadius: 8,
                                            borderWidth: 0.8,
                                            borderColor: badgeColor + '33'
                                        }}>
                                            <Text style={{ ...FONTS.fontXs, color: badgeColor, fontWeight: '700', textTransform: 'uppercase', fontSize: 10 }}>
                                                {req.status}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Divider */}
                                    <View style={{ height: 1, backgroundColor: '#F5EFF5', marginBottom: 12 }} />

                                    {/* Proposal Specs */}
                                    <View style={{ gap: 6, marginBottom: 12 }}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Consignor (Seller):</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{req.seller}</Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Consignee (Buyer):</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{req.buyer}</Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Delivered weight:</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }}>{req.deliveredQty} (vs {req.contractQty})</Text>
                                        </View>
                                    </View>

                                    {/* Net Payout Banner (Styled with TradeSetu theme) */}
                                    <View style={{
                                        backgroundColor: '#FFF5F8',
                                        borderRadius: 12,
                                        padding: 10,
                                        borderWidth: 1.2,
                                        borderColor: '#FFE0EB',
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: 12
                                    }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.primary, fontWeight: '700', fontSize: 11 }}>NET PAYOUT AMOUNT:</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '800', color: COLORS.primary, fontSize: 15 }}>{req.finalPayout}</Text>
                                    </View>

                                    {/* Actions */}
                                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            onPress={() => openModal(req)}
                                            style={{
                                                flex: 1.2,
                                                borderWidth: 1.5,
                                                borderColor: COLORS.secondary,
                                                paddingVertical: 9,
                                                borderRadius: 12,
                                                flexDirection: 'row',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                gap: 6
                                            }}
                                        >
                                            <Feather name="file-text" size={14} color={COLORS.secondary} />
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.secondary }}>Review Payout</Text>
                                        </TouchableOpacity>

                                        {isPending && (
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                onPress={() => handleApproveRequest(req)}
                                                style={{
                                                    flex: 1,
                                                    backgroundColor: COLORS.primary,
                                                    paddingVertical: 9,
                                                    borderRadius: 12,
                                                    flexDirection: 'row',
                                                    justifyContent: 'center',
                                                    alignItems: 'center',
                                                    gap: 6
                                                }}
                                            >
                                                <Feather name="check" size={14} color={COLORS.white} />
                                                <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.white }}>Approve</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                            );
                        })
                    )}
                </View>
            </ScrollView>

            {/* Slide-In Modal Detail Panel */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={closeModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 20
                }}>
                    <TouchableWithoutFeedback onPress={closeModal}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>

                    <Animated.View style={{
                        width: '95%',
                        maxWidth: 650,
                        backgroundColor: COLORS.white,
                        borderRadius: 24,
                        padding: 20,
                        maxHeight: '90%',
                        transform: [{ translateX: slideAnim }],
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                    }}>
                        {selectedRequest && (
                            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
                                {/* Modal Header */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                                        <View
                                            style={{
                                                height: 46,
                                                width: 46,
                                                borderRadius: 12,
                                                backgroundColor: '#FFF7E6',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <Feather name="file-text" size={22} color="#FFB020" />
                                        </View>
                                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                            <Text style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18, fontWeight: '700' }}>
                                                Settlement Detail
                                            </Text>
                                            <View style={{
                                                backgroundColor: selectedRequest.status === "Pending Settlement" ? '#FFF7E6' : (selectedRequest.status === "Settled" ? '#E6F7ED' : '#FFF0F5'),
                                                paddingHorizontal: 8,
                                                paddingVertical: 2,
                                                borderRadius: 20,
                                                borderWidth: 1,
                                                borderColor: selectedRequest.status === "Pending Settlement" ? '#FFE0B2' : (selectedRequest.status === "Settled" ? '#C2F0D5' : '#FFD1D1'),
                                            }}>
                                                <Text style={{
                                                    ...FONTS.fontXs,
                                                    color: selectedRequest.status === "Pending Settlement" ? '#FFB020' : (selectedRequest.status === "Settled" ? '#00BA88' : COLORS.danger),
                                                    fontWeight: '700',
                                                    fontSize: 10,
                                                    textTransform: 'capitalize'
                                                }}>
                                                    • {selectedRequest.status === "Pending Settlement" ? 'pending' : (selectedRequest.status === "Settled" ? 'accepted' : 'rejected')}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                    <TouchableOpacity
                                        onPress={closeModal}
                                        style={{
                                            height: 36,
                                            width: 36,
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            backgroundColor: '#F4EFF4',
                                            borderRadius: 18
                                        }}
                                    >
                                        <Feather name="x" size={20} color={COLORS.title} />
                                    </TouchableOpacity>
                                </View>

                                {/* Divider: Orange/yellow accent line at bottom of header */}
                                <View style={{ height: 2, backgroundColor: '#FFD1A9', marginBottom: 20 }} />

                                {/* Details Grid */}
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 15 }}>
                                    <View style={styles.detailCard}>
                                        <Text style={styles.detailCardLabel}>CONTRACT</Text>
                                        <Text style={styles.detailCardValue}>{selectedRequest.contractId}</Text>
                                    </View>
                                    <View style={styles.detailCard}>
                                        <Text style={styles.detailCardLabel}>SELLER</Text>
                                        <Text style={styles.detailCardValue}>{selectedRequest.seller}</Text>
                                    </View>
                                    <View style={styles.detailCard}>
                                        <Text style={styles.detailCardLabel}>BUYER</Text>
                                        <Text style={styles.detailCardValue}>{selectedRequest.buyer}</Text>
                                    </View>
                                    <View style={styles.detailCard}>
                                        <Text style={styles.detailCardLabel}>SETTLEMENT TYPE</Text>
                                        <View style={{ flexDirection: 'row', marginTop: 4 }}>
                                            <View style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                backgroundColor: '#FFF7E6',
                                                paddingHorizontal: 8,
                                                paddingVertical: 2,
                                                borderRadius: 6,
                                                borderWidth: 1,
                                                borderColor: '#FFE0B2',
                                            }}>
                                                <Feather name="repeat" size={10} color="#FFB020" style={{ marginRight: 4 }} />
                                                <Text style={{ ...FONTS.fontXs, color: '#FFB020', fontWeight: '700', fontSize: 11 }}>
                                                    {selectedRequest.settlementType || 'Demand'}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                    <View style={[styles.detailCard, { width: '48%' }]}>
                                        <Text style={styles.detailCardLabel}>SETTLEMENT AMOUNT</Text>
                                        <Text style={[styles.detailCardValue, { color: COLORS.title }]}>{selectedRequest.finalPayout}</Text>
                                    </View>
                                </View>

                                {/* Commodity Breakdown Table */}
                                <View style={styles.tableContainer}>
                                    <Text style={styles.tableHeading}>Commodity Breakdown</Text>

                                    <View style={styles.tableHeaderRow}>
                                        <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Commodity</Text>
                                        <Text style={[styles.tableHeaderCell, { flex: 1.2, textAlign: 'center' }]}>Quantity</Text>
                                        <Text style={[styles.tableHeaderCell, { flex: 0.8, textAlign: 'center' }]}>Rate</Text>
                                        <Text style={[styles.tableHeaderCell, { flex: 1.2, textAlign: 'center' }]}>Rate Unit</Text>
                                        <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'right' }]}>Line Total</Text>
                                    </View>

                                    {(selectedRequest.rawCommodities || []).map((comm, idx) => {
                                        const proposalComm = selectedRequest.rawProposals?.[0]?.commodities?.[idx] || {};
                                        const rate = proposalComm.rate || comm.rate || (selectedRequest.finalPayout.replace(/[^\d]/g, '')) || '0';
                                        const qty = comm.quantity_offered || comm.quantity || '0';
                                        const qtyUnit = comm.quantity_unit || 'Metric Ton';
                                        const rateUnit = comm.rate_unit || 'METRIC TON';

                                        const cat = comm.category?.category_name || comm.commodity_name || 'N/A';
                                        const sub = comm.subcategory?.subcategory_name || comm.commodity_subcategory_name || '';
                                        const varName = comm.variety?.variety_name || comm.commodity_variety_name || '';
                                        const nameParts = [cat];
                                        if (sub) nameParts.push(sub);
                                        if (varName) nameParts.push(varName);
                                        const fullname = nameParts.join(' > ');

                                        const numericRate = Number(rate) || 0;
                                        const numericQty = Number(qty) || 0;
                                        const lineTotal = numericRate * numericQty;
                                        const formattedLineTotal = lineTotal ? `₹${lineTotal.toLocaleString('en-IN')}` : selectedRequest.finalPayout;

                                        return (
                                            <View key={idx} style={styles.tableBodyRow}>
                                                <Text style={[styles.tableBodyCell, { flex: 2, fontWeight: '600', color: COLORS.title }]}>{fullname}</Text>
                                                <Text style={[styles.tableBodyCell, { flex: 1.2, textAlign: 'center' }]}>{qty} {qtyUnit}</Text>
                                                <Text style={[styles.tableBodyCell, { flex: 0.8, textAlign: 'center' }]}>₹{numericRate.toLocaleString('en-IN')}</Text>
                                                <Text style={[styles.tableBodyCell, { flex: 1.2, textAlign: 'center', fontSize: 9 }]}>{rateUnit}</Text>
                                                <Text style={[styles.tableBodyCell, { flex: 1, textAlign: 'right', fontWeight: '700', color: COLORS.title }]}>{formattedLineTotal}</Text>
                                            </View>
                                        );
                                    })}

                                    <View style={styles.tableFooterRow}>
                                        <Text style={styles.tableFooterText}>
                                            Total <Text style={{ fontWeight: '800', color: COLORS.title }}>{selectedRequest.finalPayout}</Text>
                                        </Text>
                                    </View>
                                </View>

                                {/* Payable By & Initiated By */}
                                <View style={{ flexDirection: 'row', gap: 10, marginVertical: 15 }}>
                                    <View style={[styles.detailCard, { flex: 1 }]}>
                                        <Text style={styles.detailCardLabel}>PAYABLE BY</Text>
                                        <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                            <View style={{
                                                backgroundColor: '#E6F7ED',
                                                paddingHorizontal: 10,
                                                paddingVertical: 4,
                                                borderRadius: 20,
                                                borderWidth: 1,
                                                borderColor: '#C2F0D5',
                                            }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#00BA88', fontWeight: '700', textTransform: 'capitalize' }}>
                                                    {selectedRequest.payableBy || 'Buyer'}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                    <View style={[styles.detailCard, { flex: 1.2 }]}>
                                        <Text style={styles.detailCardLabel}>INITIATED BY</Text>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5, gap: 6, flexWrap: 'wrap' }}>
                                            <View style={{
                                                backgroundColor: '#EAEFFF',
                                                paddingHorizontal: 10,
                                                paddingVertical: 4,
                                                borderRadius: 20,
                                                borderWidth: 1,
                                                borderColor: '#D0DCFF',
                                            }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#2F80ED', fontWeight: '700', textTransform: 'capitalize' }}>
                                                    {selectedRequest.initiatedByRole || 'Seller'}
                                                </Text>
                                            </View>
                                            <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '600' }} numberOfLines={1}>
                                                {selectedRequest.initiatedByCompany || 'TSCOMPANY0420265'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                {/* Action Buttons */}
                                {selectedRequest.status === "Pending Settlement" && (
                                    <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginVertical: 10 }}>
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                backgroundColor: '#00BA88',
                                                paddingHorizontal: 16,
                                                paddingVertical: 10,
                                                borderRadius: 8,
                                                gap: 6
                                            }}
                                            onPress={() => setAcceptModalVisible(true)}
                                        >
                                            <Feather name="check" size={14} color={COLORS.white} />
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.white }}>Accept</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                borderWidth: 1.5,
                                                borderColor: '#2F80ED',
                                                paddingHorizontal: 16,
                                                paddingVertical: 10,
                                                borderRadius: 8,
                                                gap: 6
                                            }}
                                            onPress={openCounterModal}
                                        >
                                            <Feather name="repeat" size={14} color="#2F80ED" />
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: '#2F80ED' }}>Counter-Offer</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                borderWidth: 1.5,
                                                borderColor: '#FF4D4F',
                                                paddingHorizontal: 16,
                                                paddingVertical: 10,
                                                borderRadius: 8,
                                                gap: 6
                                            }}
                                            onPress={() => setCancelModalVisible(true)}
                                        >
                                            <Feather name="x" size={14} color="#FF4D4F" />
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: '#FF4D4F' }}>Cancel Settlement</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}

                                {/* Negotiation History */}
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 15, marginBottom: 12 }}>
                                    <Feather name="clock" size={16} color="#7A7A7A" />
                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }}>
                                        Negotiation History (1 round)
                                    </Text>
                                </View>

                                <View style={{ flexDirection: 'row', position: 'relative' }}>
                                    {/* Left timeline line and circle */}
                                    <View style={{ alignItems: 'center', marginRight: 12, width: 24 }}>
                                        <View style={{
                                            width: 20,
                                            height: 20,
                                            borderRadius: 10,
                                            backgroundColor: '#2F80ED',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            zIndex: 2,
                                        }}>
                                            <Text style={{ color: COLORS.white, fontSize: 11, fontWeight: '700' }}>1</Text>
                                        </View>
                                        <View style={{
                                            position: 'absolute',
                                            top: 20,
                                            bottom: 0,
                                            left: 9.5,
                                            width: 2,
                                            backgroundColor: '#D0DCFF',
                                            zIndex: 1,
                                        }} />
                                    </View>

                                    {/* Right history content card */}
                                    <View style={{
                                        flex: 1,
                                        borderWidth: 1.5,
                                        borderColor: '#EAEFFF',
                                        borderRadius: 12,
                                        padding: 12,
                                        backgroundColor: COLORS.white,
                                        marginBottom: 15
                                    }}>
                                        {/* Top badges & datetime */}
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                                <View style={{
                                                    borderColor: '#2F80ED',
                                                    borderWidth: 1,
                                                    paddingHorizontal: 8,
                                                    paddingVertical: 2,
                                                    borderRadius: 12,
                                                }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#2F80ED', fontWeight: '700', fontSize: 10 }}>Seller</Text>
                                                </View>
                                                <View style={{
                                                    backgroundColor: '#EAEFFF',
                                                    paddingHorizontal: 8,
                                                    paddingVertical: 2,
                                                    borderRadius: 12,
                                                }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#2F80ED', fontWeight: '700', fontSize: 10 }}>Proposed</Text>
                                                </View>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 10 }}>Round 1</Text>
                                            </View>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 10 }}>
                                                {selectedRequest.createdDate || '19 Jun 2026'}, {selectedRequest.createdTime || '11:47 pm'}
                                            </Text>
                                        </View>

                                        {/* Total amount */}
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginBottom: 8 }}>
                                            Total: {selectedRequest.finalPayout}
                                        </Text>

                                        {/* Details sub-box */}
                                        <View style={{
                                            backgroundColor: '#F0F4FF',
                                            borderRadius: 6,
                                            paddingHorizontal: 10,
                                            paddingVertical: 6,
                                        }}>
                                            {(selectedRequest.rawCommodities || []).map((comm, idx) => {
                                                const proposalComm = selectedRequest.rawProposals?.[0]?.commodities?.[idx] || {};
                                                const rate = proposalComm.rate || comm.rate || (selectedRequest.finalPayout.replace(/[^\d]/g, '')) || '0';
                                                const rateUnit = comm.rate_unit || 'METRIC TON';

                                                const cat = comm.category?.category_name || comm.commodity_name || 'N/A';
                                                const sub = comm.subcategory?.subcategory_name || comm.commodity_subcategory_name || '';
                                                const varName = comm.variety?.variety_name || comm.commodity_variety_name || '';
                                                const nameParts = [cat];
                                                if (sub) nameParts.push(sub);
                                                if (varName) nameParts.push(varName);
                                                const fullname = nameParts.join(' > ');

                                                return (
                                                    <Text key={idx} style={{ ...FONTS.fontXs, color: '#2F80ED', fontWeight: '600' }}>
                                                        {fullname}: ₹{Number(rate).toLocaleString('en-IN')}/{rateUnit}
                                                    </Text>
                                                );
                                            })}
                                        </View>
                                    </View>
                                </View>

                                {/* Bottom Close button */}
                                <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 }}>
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        style={{
                                            borderWidth: 1.5,
                                            borderColor: '#CCCCCC',
                                            borderRadius: 6,
                                            paddingHorizontal: 16,
                                            paddingVertical: 8,
                                            backgroundColor: COLORS.white,
                                        }}
                                        onPress={closeModal}
                                    >
                                        <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '700' }}>Close</Text>
                                    </TouchableOpacity>
                                </View>
                            </ScrollView>
                        )}
                    </Animated.View>
                </View>
            </Modal>

            {/* Accept Settlement Popup */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={acceptModalVisible}
                onRequestClose={() => setAcceptModalVisible(false)}
            >
                <View style={styles.popupOverlay}>
                    <TouchableWithoutFeedback onPress={() => setAcceptModalVisible(false)}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>
                    <View style={styles.popupContainer}>
                        {/* Header */}
                        <View style={styles.popupHeader}>
                            <Text style={styles.popupTitle}>Accept Settlement</Text>
                            <TouchableOpacity onPress={() => setAcceptModalVisible(false)}>
                                <Feather name="x" size={20} color="#7A7A7A" />
                            </TouchableOpacity>
                        </View>
                        {/* Divider */}
                        <View style={{ height: 1.5, backgroundColor: '#EAEAEA', width: '100%', marginBottom: 15 }} />
                        {/* Body */}
                        <Text style={styles.popupBodyText}>
                            Accepting will finalise the settlement. The non-initiating party will then need to upload the settlement invoice.
                        </Text>
                        {/* Actions */}
                        <View style={styles.popupActionsRow}>
                            <TouchableOpacity
                                style={styles.popupCancelButton}
                                onPress={() => setAcceptModalVisible(false)}
                            >
                                <Text style={styles.popupCancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.popupConfirmAcceptButton}
                                disabled={isResponding}
                                onPress={async () => {
                                    await confirmApproveSettlement(selectedRequest);
                                }}
                            >
                                {isResponding ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <>
                                        <Feather name="check" size={14} color={COLORS.white} style={{ marginRight: 4 }} />
                                        <Text style={styles.popupConfirmButtonText}>Accept</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Submit Counter-Offer Popup */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={counterModalVisible}
                onRequestClose={() => setCounterModalVisible(false)}
            >
                <View style={styles.popupOverlay}>
                    <TouchableWithoutFeedback onPress={() => setCounterModalVisible(false)}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>
                    <View style={[styles.popupContainer, { maxWidth: 500 }]}>
                        {/* Header */}
                        <View style={styles.popupHeader}>
                            <Text style={styles.popupTitle}>Submit Counter-Offer</Text>
                            <TouchableOpacity onPress={() => setCounterModalVisible(false)}>
                                <Feather name="x" size={20} color="#7A7A7A" />
                            </TouchableOpacity>
                        </View>
                        {/* Divider */}
                        <View style={{ height: 1.5, backgroundColor: '#EAEAEA', width: '100%', marginBottom: 15 }} />

                        {/* Card Content */}
                        {selectedRequest && (() => {
                            const comm = selectedRequest.rawCommodities?.[0] || {};
                            const qty = comm.quantity_offered || comm.quantity || '0';
                            const qtyUnit = comm.quantity_unit || 'Metric Ton';

                            const cat = comm.category?.category_name || comm.commodity_name || 'N/A';
                            const sub = comm.subcategory?.subcategory_name || comm.commodity_subcategory_name || '';
                            const varName = comm.variety?.variety_name || comm.commodity_variety_name || '';
                            const nameParts = [cat];
                            if (sub) nameParts.push(sub);
                            if (varName) nameParts.push(varName);
                            const fullname = nameParts.join(' > ');

                            return (
                                <View style={{
                                    borderWidth: 1,
                                    borderColor: '#EAEAEA',
                                    borderLeftWidth: 4,
                                    borderLeftColor: '#FFB020',
                                    borderRadius: 8,
                                    padding: 15,
                                    backgroundColor: COLORS.white,
                                    marginBottom: 10
                                }}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                        <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.title, flex: 1 }} numberOfLines={2}>
                                            {fullname}
                                        </Text>
                                        <Text style={{ fontSize: 11, color: '#7A7A7A' }}>
                                            Locked Qty: <Text style={{ fontWeight: '700', color: COLORS.title }}>{qty} {qtyUnit}</Text>
                                        </Text>
                                    </View>

                                    <Text style={{ fontSize: 11, fontWeight: '600', color: '#495057', marginBottom: 6 }}>
                                        Counter Rate per Unit (₹) <Text style={{ color: COLORS.danger }}>*</Text>
                                    </Text>

                                    <TextInput
                                        style={{
                                            height: 46,
                                            borderWidth: 1,
                                            borderColor: '#CCCCCC',
                                            borderRadius: 8,
                                            paddingHorizontal: 12,
                                            color: COLORS.title,
                                            fontWeight: '600',
                                            fontSize: 14,
                                        }}
                                        keyboardType="numeric"
                                        value={counterRate}
                                        onChangeText={setCounterRate}
                                    />
                                </View>
                            );
                        })()}

                        <Text style={{ fontSize: 11, color: '#7A7A7A', marginBottom: 15 }}>
                            Quantities are locked. You may only adjust the rate per commodity.
                        </Text>

                        {/* Actions */}
                        <View style={styles.popupActionsRow}>
                            <TouchableOpacity
                                style={styles.popupCancelButton}
                                onPress={() => setCounterModalVisible(false)}
                            >
                                <Text style={styles.popupCancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.popupConfirmCounterButton}
                                disabled={isResponding}
                                onPress={async () => {
                                    try {
                                        const newRate = Number(counterRate) || 0;
                                        if (newRate <= 0) {
                                            Alert.alert('Invalid Rate', 'Please enter a positive number.');
                                            return;
                                        }

                                        // Calculate new total amount
                                        const comm = selectedRequest.rawCommodities?.[0] || {};
                                        const qty = Number(comm.quantity_offered || comm.quantity) || 0;
                                        const newTotal = newRate * qty;
                                        const finalPayoutStr = `₹${newTotal.toLocaleString('en-IN')}`;

                                        if (selectedRequest && selectedRequest.dbId) {
                                            const categoryId = comm.commodity_category_id || comm.category_id || comm.category?.id || 24;
                                            const subcategoryId = comm.commodity_subcategory_id || comm.commodity_sub_category_id || comm.subcategory_id || comm.subcategory?.id || 24;
                                            const varietyId = comm.commodity_variety_id || comm.variety_id || comm.variety?.id || 24;

                                            dispatch(respondSettlementRequest({
                                                id: selectedRequest.dbId,
                                                data: {
                                                    action: "counter",
                                                    commodities: [
                                                        {
                                                            commodity_category_id: Number(categoryId),
                                                            commodity_subcategory_id: Number(subcategoryId),
                                                            commodity_variety_id: Number(varietyId),
                                                            quantity_offered: Number(qty),
                                                            offered_quantity: Number(qty),
                                                            rate: Number(newRate),
                                                            offered_rate: Number(newRate),
                                                            rate_offered: Number(newRate)
                                                        }
                                                    ]
                                                }
                                            }));
                                            return;
                                        }

                                        // Update local copy
                                        const updatedRequest = {
                                            ...selectedRequest,
                                            finalPayout: finalPayoutStr,
                                            grossPayout: finalPayoutStr,
                                            isUserSubmitted: true,
                                        };

                                        // Update mock raw proposals with new counter rate
                                        if (updatedRequest.rawProposals && updatedRequest.rawProposals.length > 0) {
                                            const latest = { ...updatedRequest.rawProposals[updatedRequest.rawProposals.length - 1] };
                                            latest.total_amount = newTotal.toString();
                                            if (latest.commodities && latest.commodities.length > 0) {
                                                latest.commodities = [{ ...latest.commodities[0], rate: newRate.toString(), amount: newTotal.toString() }];
                                            }
                                            updatedRequest.rawProposals = [...updatedRequest.rawProposals.slice(0, -1), latest];
                                        }

                                        // Fallback removed as app is now fully API dependent

                                        // Re-select request to refresh details modal
                                        setSelectedRequest(updatedRequest);
                                        setCounterModalVisible(false);
                                        setIsSuccessResponse(true);
                                        setApiResponseMsg(`Counter-offer of ${finalPayoutStr} submitted successfully.`);
                                        setResponseModalVisible(true);
                                    } catch (err) {
                                        setIsSuccessResponse(false);
                                        setApiResponseMsg('Failed to submit counter-offer.');
                                        setResponseModalVisible(true);
                                    }
                                }}
                            >
                                {isResponding ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <>
                                        <Feather name="repeat" size={14} color={COLORS.white} style={{ marginRight: 4 }} />
                                        <Text style={styles.popupConfirmButtonText}>Submit Counter</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Cancel Settlement Popup */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={cancelModalVisible}
                onRequestClose={() => setCancelModalVisible(false)}
            >
                <View style={styles.popupOverlay}>
                    <TouchableWithoutFeedback onPress={() => setCancelModalVisible(false)}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>
                    <View style={styles.popupContainer}>
                        {/* Header */}
                        <View style={styles.popupHeader}>
                            <Text style={styles.popupTitle}>Cancel Settlement</Text>
                            <TouchableOpacity onPress={() => setCancelModalVisible(false)}>
                                <Feather name="x" size={20} color="#7A7A7A" />
                            </TouchableOpacity>
                        </View>
                        {/* Divider */}
                        <View style={{ height: 1.5, backgroundColor: '#EAEAEA', width: '100%', marginBottom: 15 }} />
                        {/* Body */}
                        <Text style={styles.popupBodyText}>
                            Cancel this settlement? The locked quantity will be released.
                        </Text>
                        {/* Actions */}
                        <View style={styles.popupActionsRow}>
                            <TouchableOpacity
                                style={styles.popupCancelButton}
                                onPress={() => setCancelModalVisible(false)}
                            >
                                <Text style={styles.popupCancelButtonText}>No, Keep</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.popupConfirmCancelButton}
                                disabled={isCancelling}
                                onPress={async () => {
                                    if (selectedRequest && selectedRequest.dbId) {
                                        dispatch(cancelSettlementRequest({ id: selectedRequest.dbId }));
                                        return;
                                    }
                                    try {
                                        const updatedRequest = { ...selectedRequest, status: 'Rejected', rawStatus: 'cancelled' };
                                        // Fallback removed as app is now fully API dependent
                                        setSelectedRequest(updatedRequest);
                                        setCancelModalVisible(false);
                                        closeModal();
                                        setIsSuccessResponse(true);
                                        setApiResponseMsg('Settlement proposal cancelled successfully.');
                                        setResponseModalVisible(true);
                                    } catch (err) {
                                        setIsSuccessResponse(false);
                                        setApiResponseMsg('Failed to cancel settlement.');
                                        setResponseModalVisible(true);
                                    }
                                }}
                            >
                                {isCancelling ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <>
                                        <Feather name="x" size={14} color={COLORS.white} style={{ marginRight: 4 }} />
                                        <Text style={styles.popupConfirmButtonText}>Yes, Cancel</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <CustomAlert
                visible={responseModalVisible}
                isSuccess={isSuccessResponse}
                message={apiResponseMsg}
                onClose={() => setResponseModalVisible(false)}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    detailCard: {
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: '#EAEAEA',
        borderTopWidth: 3,
        borderTopColor: '#FFB020',
        width: '48%',
        minWidth: 120,
        flexGrow: 1,
    },
    detailCardLabel: {
        fontSize: 9,
        fontWeight: '700',
        color: '#7A7A7A',
        textTransform: 'uppercase',
    },
    detailCardValue: {
        fontSize: 13,
        fontWeight: '700',
        color: '#2C2C2C',
        marginTop: 4,
    },
    tableContainer: {
        backgroundColor: COLORS.white,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#EAEAEA',
        overflow: 'hidden',
        marginVertical: 10,
    },
    tableHeading: {
        ...FONTS.font,
        fontWeight: '700',
        color: COLORS.title,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        backgroundColor: '#FDFDFD',
    },
    tableHeaderRow: {
        flexDirection: 'row',
        backgroundColor: '#F8F9FA',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#EAEAEA',
    },
    tableHeaderCell: {
        fontSize: 10,
        fontWeight: '700',
        color: '#7A7A7A',
        textTransform: 'uppercase',
    },
    tableBodyRow: {
        flexDirection: 'row',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        alignItems: 'center',
    },
    tableBodyCell: {
        fontSize: 11,
        color: '#495057',
    },
    tableFooterRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        backgroundColor: '#F8F9FA',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: '#EAEAEA',
    },
    tableFooterText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#495057',
    },
    popupOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    popupContainer: {
        width: '90%',
        maxWidth: 450,
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 6,
    },
    popupHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    popupTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.title,
    },
    popupBodyText: {
        fontSize: 13,
        color: '#495057',
        lineHeight: 18,
        marginBottom: 20,
    },
    popupActionsRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 8,
    },
    popupCancelButton: {
        borderWidth: 1.5,
        borderColor: '#CCCCCC',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.white,
    },
    popupCancelButtonText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#495057',
    },
    popupConfirmAcceptButton: {
        flexDirection: 'row',
        backgroundColor: '#00BA88',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    popupConfirmCancelButton: {
        flexDirection: 'row',
        backgroundColor: '#FF4D4F',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    popupConfirmCounterButton: {
        flexDirection: 'row',
        backgroundColor: '#2F80ED',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    popupConfirmButtonText: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.white,
    },
});

export default SettlementRequests;
