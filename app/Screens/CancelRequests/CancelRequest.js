import React, { useState, useRef, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl, Modal, TouchableWithoutFeedback, Animated, Dimensions, Easing, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getCancelRequestsRequest } from '../../store/slices/contract/cancelRequests/cancelRequestsSlice';
import axiosInstance from '../../services/api/axiosInstance';
import CustomAlert from '../../components/Modal/CustomAlert';

const { width } = Dimensions.get('window');

const DetailItem = ({ label, value, fullWidth = false }) => {
    return (
        <View style={{ marginBottom: 16, width: fullWidth ? '100%' : '48%', zIndex: 1 }}>
            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4, opacity: 0.7 }}>{label}</Text>
            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{value}</Text>
        </View>
    );
};

const CancelRequest = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const [searchText, setSearchText] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    // Modal state
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Acknowledge action states
    const [actionType, setActionType] = useState(null);
    const [remarks, setRemarks] = useState('');
    const [acknowledgeLoading, setAcknowledgeLoading] = useState(false);

    // Custom Alert state
    const [alertConfig, setAlertConfig] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'info',
        onConfirm: () => {}
    });

    // Redux state
    const { cancelRequests: apiCancelRequests, isLoading, error } = useSelector(state => state.cancelRequests);

    useEffect(() => {
        dispatch(getCancelRequestsRequest());
    }, [dispatch]);

    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getCancelRequestsRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Mapping Cancel Requests dynamically from API response
    const cancelRequests = useMemo(() => {
        const list = apiCancelRequests || [];
        return list.map((item, index) => {
            // Status formatting
            let status = item.my_status || item.status || "Pending";
            if (typeof status === 'string') {
                if (status.toLowerCase() === "pending") status = "Pending";
                else if (status.toLowerCase() === "approved" || status.toLowerCase() === "accepted") status = "Approved";
                else if (status.toLowerCase() === "rejected") status = "Rejected";
            }

            const formattedDate = item.requested_at || item.created_at || item.createdAt
                ? new Date(item.requested_at || item.created_at || item.createdAt).toLocaleString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : "N/A";

            return {
                id: item.cancellation_id ? `Cancellation #${item.cancellation_id}` : `CR-2026-0${100 + index}`,
                cancellation_id: item.cancellation_id,
                contractId: item.contract_number || `CT-2026-0${index}`,
                contract_id: item.contract_id,
                seller: item.seller_entity || item.seller_name || "N/A",
                buyer: item.buyer_entity || item.buyer_name || "N/A",
                commodity: "N/A",
                price: "N/A",
                quantity: "N/A",
                status: status,
                cancellationAmount: "None",
                payableBy: "N/A",
                reason: item.cancellation_reason || item.reason || "N/A",
                date: formattedDate,
                action_needed: item.action_needed,
                seller_status: item.seller_status || "pending",
                buyer_status: item.buyer_status || "pending",
                contract_status: item.contract_status || "cancellation_requested",
                my_role: item.my_role || "seller",
            };
        });
    }, [apiCancelRequests]);

    const filteredRequests = useMemo(() => {
        return cancelRequests.filter(item =>
            item.id.toLowerCase().includes(searchText.toLowerCase()) ||
            item.contractId.toLowerCase().includes(searchText.toLowerCase()) ||
            item.seller.toLowerCase().includes(searchText.toLowerCase()) ||
            item.buyer.toLowerCase().includes(searchText.toLowerCase()) ||
            item.commodity.toLowerCase().includes(searchText.toLowerCase())
        );
    }, [cancelRequests, searchText]);

    const stats = useMemo(() => {
        const total = filteredRequests.length;
        const pending = filteredRequests.filter(r => r.status === "Pending").length;
        const approved = filteredRequests.filter(r => r.status === "Approved").length;
        const rejected = filteredRequests.filter(r => r.status === "Rejected").length;
        return { total, pending, approved, rejected };
    }, [filteredRequests]);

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

    const closeModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setModalVisible(false);
            setSelectedRequest(null);
            setActionType(null);
            setRemarks('');
        });
    };

    const handleConfirmAcknowledge = async () => {
        if (!selectedRequest) return;
        if (actionType === 'rejected' && !remarks.trim()) {
            setAlertConfig({
                visible: true,
                title: "Required",
                message: "Please provide a reason for rejecting.",
                type: "warning",
                onConfirm: () => setAlertConfig(prev => ({ ...prev, visible: false }))
            });
            return;
        }

        try {
            setAcknowledgeLoading(true);
            const response = await axiosInstance.put('/contract-cancellation/acknowledge', {
                contract_id: selectedRequest.contract_id,
                action: actionType,
                remarks: remarks
            });

            if (response.data && response.data.success) {
                setAlertConfig({
                    visible: true,
                    title: "Success",
                    message: `Cancellation request has been successfully ${actionType === 'accepted' ? 'accepted' : 'rejected'}.`,
                    type: "success",
                    onConfirm: () => {
                        setAlertConfig(prev => ({ ...prev, visible: false }));
                        closeModal();
                        dispatch(getCancelRequestsRequest());
                    }
                });
            } else {
                setAlertConfig({
                    visible: true,
                    title: "Error",
                    message: response.data?.message || "Failed to update cancellation request.",
                    type: "error",
                    onConfirm: () => setAlertConfig(prev => ({ ...prev, visible: false }))
                });
            }
        } catch (err) {
            console.error("Error acknowledging cancellation request:", err);
            setAlertConfig({
                visible: true,
                title: "Error",
                message: err.response?.data?.message || err.message || "Something went wrong.",
                type: "error",
                onConfirm: () => setAlertConfig(prev => ({ ...prev, visible: false }))
            });
        } finally {
            setAcknowledgeLoading(false);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Contract Cancellations'}
            />
            <ScrollView
                contentContainerStyle={{ paddingBottom: 40 }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            >
                <View style={GlobalStyleSheet.container}>

                    {/* Visual Headline */}
                    <View style={{ marginVertical: 8 }}>
                        <Text style={{ ...FONTS.h4, color: COLORS.title, fontWeight: '700' }}>Cancel Request Hub</Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginTop: 2 }}>Manage contract dissolution requests, compensation, and approvals.</Text>
                    </View>

                    {/* Quick Stats Panel */}
                    <View style={{ 
                        flexDirection: 'row', 
                        justifyContent: 'space-between', 
                        marginVertical: 18,
                        gap: 8
                    }}>
                        {[
                            { label: "Total CRs", val: stats.total, color: COLORS.primary, bg: COLORS.primaryLight },
                            { label: "Pending", val: stats.pending, color: '#FFB020', bg: '#FFF7E6' },
                            { label: "Approved", val: stats.approved, color: '#00BA88', bg: '#E6F7ED' },
                            { label: "Rejected", val: stats.rejected, color: COLORS.danger, bg: '#FFF0F5' }
                        ].map((stat, i) => (
                            <View key={i} style={{ 
                                flex: 1, 
                                backgroundColor: stat.bg, 
                                borderRadius: 14, 
                                padding: 12, 
                                alignItems: 'center',
                                borderWidth: 1,
                                borderColor: 'rgba(0,0,0,0.03)'
                            }}>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 10, fontWeight: '600', textTransform: 'uppercase' }}>{stat.label}</Text>
                                <Text style={{ ...FONTS.h5, color: stat.color, fontWeight: '800', marginTop: 4 }}>{stat.val}</Text>
                            </View>
                        ))}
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
                            placeholder="Search by ID, Contract, Buyer or Seller..."
                            placeholderTextColor={COLORS.label}
                            value={searchText}
                            onChangeText={setSearchText}
                        />
                    </View>

                    {/* Request List */}
                    {isLoading && !refreshing ? (
                        <View style={{ padding: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 15 }}>Loading requests...</Text>
                        </View>
                    ) : filteredRequests.length === 0 ? (
                        <View style={{ padding: 40, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: '#EAEAEA' }}>
                            <Feather name="folder-minus" size={48} color={COLORS.primary} style={{ opacity: 0.4, marginBottom: 15 }} />
                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16 }}>No Cancellation Requests</Text>
                            <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginTop: 4 }}>No cancellation records found matching your filters.</Text>
                        </View>
                    ) : (
                        filteredRequests.map((req) => {
                            const isPending = req.status === "Pending";

                            return (
                                <View key={req.id} style={{
                                    backgroundColor: COLORS.white,
                                    borderRadius: 16,
                                    marginBottom: 16,
                                    padding: 16,
                                    borderWidth: 1,
                                    borderColor: '#EAEAEA',
                                    shadowColor: COLORS.primary,
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.01,
                                    shadowRadius: 5,
                                    elevation: 1
                                }}>
                                    {/* Header Section */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                                        <View style={{ flex: 1, marginRight: 8 }}>
                                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16 }}>{req.id}</Text>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginTop: 2 }}>
                                                Contract: {req.contractId} {req.contract_id ? `(ID #${req.contract_id})` : ''}
                                            </Text>
                                        </View>
                                        <View style={{ alignItems: 'flex-end', gap: 6 }}>
                                            <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                                                {req.action_needed && (
                                                    <View style={{ 
                                                        backgroundColor: '#fff0f0', 
                                                        paddingHorizontal: 8, 
                                                        paddingVertical: 4, 
                                                        borderRadius: 12,
                                                        borderWidth: 1,
                                                        borderColor: '#f46a6a40'
                                                    }}>
                                                        <Text style={{ ...FONTS.fontXs, color: '#f46a6a', fontWeight: '700', fontSize: 9 }}>Action Req.</Text>
                                                    </View>
                                                )}
                                                <View style={{ 
                                                    backgroundColor: req.my_role === 'seller' ? '#eef0fb' : '#e6f9f6', 
                                                    paddingHorizontal: 8, 
                                                    paddingVertical: 4, 
                                                    borderRadius: 12,
                                                    borderWidth: 1,
                                                    borderColor: req.my_role === 'seller' ? '#556ee640' : '#0ab39c40'
                                                }}>
                                                    <Text style={{ ...FONTS.fontXs, color: req.my_role === 'seller' ? '#556ee6' : '#0ab39c', fontWeight: '700', textTransform: 'capitalize', fontSize: 9 }}>
                                                        {req.my_role}
                                                    </Text>
                                                </View>
                                            </View>
                                            
                                            <View style={{ flexDirection: 'row', gap: 4 }}>
                                                <View style={{ 
                                                    backgroundColor: req.seller_status === 'approved' || req.seller_status === 'accepted' ? '#e6f9f6' : (req.seller_status === 'rejected' ? '#fff0f0' : '#fff9e6'), 
                                                    paddingHorizontal: 6, 
                                                    paddingVertical: 3, 
                                                    borderRadius: 6,
                                                    borderWidth: 0.8,
                                                    borderColor: req.seller_status === 'approved' || req.seller_status === 'accepted' ? '#0ab39c30' : (req.seller_status === 'rejected' ? '#f46a6a30' : '#ffb02030')
                                                }}>
                                                    <Text style={{ ...FONTS.fontXs, color: req.seller_status === 'approved' || req.seller_status === 'accepted' ? '#0ab39c' : (req.seller_status === 'rejected' ? '#f46a6a' : '#ffb020'), fontWeight: '700', fontSize: 9, textTransform: 'capitalize' }}>
                                                        Seller: {req.seller_status}
                                                    </Text>
                                                </View>
                                                <View style={{ 
                                                    backgroundColor: req.buyer_status === 'approved' || req.buyer_status === 'accepted' ? '#e6f9f6' : (req.buyer_status === 'rejected' ? '#fff0f0' : '#fff9e6'), 
                                                    paddingHorizontal: 6, 
                                                    paddingVertical: 3, 
                                                    borderRadius: 6,
                                                    borderWidth: 0.8,
                                                    borderColor: req.buyer_status === 'approved' || req.buyer_status === 'accepted' ? '#0ab39c30' : (req.buyer_status === 'rejected' ? '#f46a6a30' : '#ffb02030')
                                                }}>
                                                    <Text style={{ ...FONTS.fontXs, color: req.buyer_status === 'approved' || req.buyer_status === 'accepted' ? '#0ab39c' : (req.buyer_status === 'rejected' ? '#f46a6a' : '#ffb020'), fontWeight: '700', fontSize: 9, textTransform: 'capitalize' }}>
                                                        Buyer: {req.buyer_status}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                    </View>

                                    {/* Card Details */}
                                    <View style={{ gap: 8, marginBottom: 14 }}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Consignor (Seller):</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{req.seller}</Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Consignee (Buyer):</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{req.buyer}</Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Contract Status:</Text>
                                            <View style={{ 
                                                backgroundColor: '#FFF3E0', 
                                                paddingHorizontal: 8, 
                                                paddingVertical: 3, 
                                                borderRadius: 6,
                                                borderWidth: 0.8,
                                                borderColor: '#FD7E1440'
                                            }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#FD7E14', fontWeight: '700', textTransform: 'capitalize', fontSize: 10 }}>
                                                    {req.contract_status ? req.contract_status.replace(/_/g, ' ') : 'Cancellation Requested'}
                                                </Text>
                                            </View>
                                        </View>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Requested On:</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title, fontSize: 12 }}>{req.date}</Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Reason:</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title, maxWidth: '75%', textAlign: 'right' }} numberOfLines={2}>{req.reason}</Text>
                                        </View>
                                    </View>

                                    {/* Action Buttons */}
                                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                                        <TouchableOpacity 
                                            activeOpacity={0.8}
                                            onPress={() => openModal(req)}
                                            style={{ 
                                                flex: 1.2, 
                                                borderWidth: 1.5,
                                                borderColor: COLORS.primary,
                                                paddingVertical: 9, 
                                                borderRadius: 12, 
                                                flexDirection: 'row', 
                                                justifyContent: 'center', 
                                                alignItems: 'center', 
                                                gap: 6 
                                            }}
                                        >
                                            <Feather name="eye" size={14} color={COLORS.primary} />
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.primary }}>Review Request</Text>
                                        </TouchableOpacity>

                                        {req.action_needed && isPending && (
                                            <TouchableOpacity 
                                                activeOpacity={0.8}
                                                onPress={() => {
                                                    setSelectedRequest(req);
                                                    setActionType('accepted');
                                                    setModalVisible(true);
                                                    Animated.timing(slideAnim, {
                                                        toValue: 0,
                                                        duration: 400,
                                                        useNativeDriver: true,
                                                        easing: Easing.out(Easing.ease),
                                                    }).start();
                                                }}
                                                style={{ 
                                                    flex: 1, 
                                                    backgroundColor: '#0ab39c', 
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

            {/* Slide in Modal */}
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
                        width: '100%',
                        maxWidth: 400,
                        backgroundColor: COLORS.white,
                        borderRadius: 24,
                        padding: 25,
                        transform: [{ translateX: slideAnim }],
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                    }}>
                        {selectedRequest && (
                            <View>
                                {/* Modal Header */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                        <View
                                            style={{
                                                height: 54,
                                                width: 54,
                                                borderRadius: 16,
                                                backgroundColor: COLORS.primaryLight,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 15,
                                            }}
                                        >
                                            <Feather name="file-minus" size={26} color={COLORS.primary} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18 }} numberOfLines={1}>
                                                {selectedRequest.id}
                                            </Text>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Contract Ref: {selectedRequest.contractId}</Text>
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

                                {/* Divider */}
                                <View style={{ height: 1, backgroundColor: '#F2EAF2', marginBottom: 20 }} />

                                {/* Details Grid */}
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 10 }}>
                                    <DetailItem
                                        label="Consignor (Seller)"
                                        value={selectedRequest.seller}
                                    />
                                    <DetailItem
                                        label="Consignee (Buyer)"
                                        value={selectedRequest.buyer}
                                    />
                                    <DetailItem
                                        label="Request Date"
                                        value={selectedRequest.date}
                                    />
                                    <DetailItem
                                        label="Contract Status"
                                        value={selectedRequest.contract_status ? selectedRequest.contract_status.replace(/_/g, ' ').toUpperCase() : 'CANCELLATION REQUESTED'}
                                    />
                                    <DetailItem
                                        label="Dissolution Reason"
                                        value={selectedRequest.reason}
                                        fullWidth
                                    />
                                </View>

                                {/* Actions */}
                                <View style={{ marginTop: 10 }}>
                                    {selectedRequest.action_needed && selectedRequest.status === "Pending" ? (
                                        actionType === null ? (
                                            <View style={{ flexDirection: 'row', gap: 10 }}>
                                                <TouchableOpacity
                                                    activeOpacity={0.8}
                                                    style={{
                                                        flex: 1,
                                                        backgroundColor: '#fee2e2',
                                                        borderRadius: 14,
                                                        paddingVertical: 14,
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                    }}
                                                    onPress={() => setActionType('rejected')}
                                                >
                                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.danger, fontSize: 15 }}>Reject</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity
                                                    activeOpacity={0.8}
                                                    style={{
                                                        flex: 1.5,
                                                        backgroundColor: COLORS.primary,
                                                        borderRadius: 14,
                                                        paddingVertical: 14,
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        shadowColor: COLORS.primary,
                                                        shadowOffset: { width: 0, height: 4 },
                                                        shadowOpacity: 0.3,
                                                        shadowRadius: 5,
                                                        elevation: 5,
                                                    }}
                                                    onPress={() => setActionType('accepted')}
                                                >
                                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Approve Cancel</Text>
                                                </TouchableOpacity>
                                            </View>
                                        ) : (
                                            <View>
                                                <View style={{ backgroundColor: actionType === 'accepted' ? '#e6f9f6' : '#fff0f0', padding: 12, borderRadius: 8, marginBottom: 12 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: actionType === 'accepted' ? '#0ab39c' : '#f46a6a', fontWeight: '600' }}>
                                                        {actionType === 'accepted'
                                                            ? "You are agreeing to cancel this contract. This action will be recorded."
                                                            : "You are rejecting this cancellation request. The contract will remain active."}
                                                    </Text>
                                                </View>
                                                
                                                <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.title, marginBottom: 6 }}>
                                                    Remarks {actionType === 'rejected' ? <Text style={{ color: COLORS.danger }}>*</Text> : <Text style={{ color: COLORS.text, opacity: 0.6 }}>(optional)</Text>}
                                                </Text>
                                                <TextInput
                                                    style={{
                                                        borderWidth: 1,
                                                        borderColor: '#e9ecef',
                                                        borderRadius: 8,
                                                        padding: 10,
                                                        height: 80,
                                                        textAlignVertical: 'top',
                                                        ...FONTS.font,
                                                        color: COLORS.title,
                                                        marginBottom: 15
                                                    }}
                                                    multiline
                                                    placeholder={actionType === 'rejected' ? "Please provide a reason for rejecting..." : "e.g. We agree to the cancellation"}
                                                    value={remarks}
                                                    onChangeText={setRemarks}
                                                />

                                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                                    <TouchableOpacity
                                                        disabled={acknowledgeLoading}
                                                        onPress={() => {
                                                            setActionType(null);
                                                            setRemarks('');
                                                        }}
                                                        style={{
                                                            flex: 1,
                                                            backgroundColor: '#f1f5f9',
                                                            paddingVertical: 12,
                                                            borderRadius: 10,
                                                            alignItems: 'center',
                                                            justifyContent: 'center'
                                                        }}
                                                    >
                                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.text }}>Back</Text>
                                                    </TouchableOpacity>

                                                    <TouchableOpacity
                                                        disabled={acknowledgeLoading || (actionType === 'rejected' && !remarks.trim())}
                                                        onPress={handleConfirmAcknowledge}
                                                        style={{
                                                            flex: 1.5,
                                                            backgroundColor: actionType === 'accepted' ? '#0ab39c' : '#f46a6a',
                                                            paddingVertical: 12,
                                                            borderRadius: 10,
                                                            alignItems: 'center',
                                                            flexDirection: 'row',
                                                            justifyContent: 'center',
                                                            gap: 6,
                                                            opacity: (actionType === 'rejected' && !remarks.trim()) ? 0.6 : 1
                                                        }}
                                                    >
                                                        {acknowledgeLoading ? (
                                                            <ActivityIndicator size="small" color={COLORS.white} />
                                                        ) : (
                                                            <>
                                                                <Feather name={actionType === 'accepted' ? 'check' : 'x'} size={14} color={COLORS.white} />
                                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white }}>Confirm</Text>
                                                            </>
                                                        )}
                                                    </TouchableOpacity>
                                                </View>
                                            </View>
                                        )
                                    ) : (
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={{
                                                flex: 1,
                                                backgroundColor: COLORS.primary,
                                                borderRadius: 14,
                                                paddingVertical: 14,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                shadowColor: COLORS.primary,
                                                shadowOffset: { width: 0, height: 4 },
                                                shadowOpacity: 0.3,
                                                shadowRadius: 5,
                                                elevation: 5,
                                            }}
                                            onPress={closeModal}
                                        >
                                            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Close Panel</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </View>
                        )}
                    </Animated.View>
                </View>
            </Modal>

            <CustomAlert
                visible={alertConfig.visible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onConfirm={alertConfig.onConfirm}
            />

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({});

export default CancelRequest;
