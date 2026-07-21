import React, { useState, useEffect } from 'react';
import { Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Dimensions, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { getAmendRequestsRequest } from '../../store/slices/contract/amendRequests/amendRequestsSlice';
import axiosInstance from '../../services/api/axiosInstance';
import CustomAlert from '../../components/Modal/CustomAlert';
import FilterTabs from '../../components/Filter/FilterTabs';
import AmendConfirmModal from './AmendConfirmModal';

const FIELD_META = {
    delivery_period_from: { label: "Delivery From" },
    delivery_period_to: { label: "Delivery To" },
    payment_term: { label: "Payment Term" },
    incoterm: { label: "Incoterm" },
    origin: { label: "Origin" },
    destination: { label: "Destination" },
    delivery_basis: { label: "Delivery Basis" },
    transportation_by: { label: "Transportation By" },
    quantity_quality_final_at: { label: "Qty/Quality Final At" },
    others_terms: { label: "Other Terms" },
    price: { label: "Price" },
    quantity: { label: "Quantity" }
};

const getFieldLabel = (fieldName) => {
    return FIELD_META[fieldName]?.label || fieldName?.replace(/_id$/g, '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Field';
};

const DetailItem = ({ label, value, fullWidth = false }) => {
    return (
        <View style={{ marginBottom: 16, width: fullWidth ? '100%' : '48%', zIndex: 1 }}>
            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4, opacity: 0.7 }}>{label}</Text>
            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{value}</Text>
        </View>
    );
};

const DiffBadge = ({ label, original, amended }) => {
    return (
        <View style={{
            backgroundColor: '#F8FAFC',
            borderRadius: 12,
            padding: 12,
            borderWidth: 1,
            borderColor: '#E2E8F0',
            marginBottom: 10
        }}>
            <Text style={{ ...FONTS.fontXs, color: '#64748B', fontWeight: '700', fontSize: 11, marginBottom: 6 }}>{label}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ backgroundColor: '#FEE2E2', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, flex: 1 }}>
                    <Text style={{ ...FONTS.fontXs, color: '#EF4444', fontWeight: '600', fontSize: 13 }}>{original}</Text>
                </View>
                <Feather name="arrow-right" size={14} color={COLORS.text} style={{ opacity: 0.5 }} />
                <View style={{ backgroundColor: '#D1FAE5', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, flex: 1 }}>
                    <Text style={{ ...FONTS.fontXs, color: '#059669', fontWeight: '600', fontSize: 13 }}>{amended}</Text>
                </View>
            </View>
        </View>
    );
};

const AmendRequestDetails = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const dispatch = useDispatch();

    const { request } = route.params || {};
    console.log("AmendRequestDetails request object:", request);

    const [activeTab, setActiveTab] = useState('revisions');
    const [apiContractDetails, setApiContractDetails] = useState(null);
    const [isFetchingDetails, setIsFetchingDetails] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = async () => {
        setRefreshing(true);
        if (request && request.contract_id) {
            try {
                const res = await axiosInstance.get('/contract/details/all');
                if (res.data && Array.isArray(res.data)) {
                    const matched = res.data.find(c => String(c.id) === String(request.contract_id));
                    setApiContractDetails(matched || null);
                }
            } catch (err) {
                console.log("Error refreshing contract details", err);
            }
        }
        setRefreshing(false);
    };

    // Acknowledge action states
    const [actionType, setActionType] = useState(null);
    const [confirmModalVisible, setConfirmModalVisible] = useState(false);
    const [acknowledgeLoading, setAcknowledgeLoading] = useState(false);

    // Custom Alert state
    const [alertConfig, setAlertConfig] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'info',
        onConfirm: () => { }
    });

    const tabs = [
        { name: 'revisions', label: 'Revisions' },
        { name: 'basic_info', label: 'Basic Info' },
        { name: 'party_info', label: 'Party Info' },
        { name: 'commodity', label: 'Commodity' },
        { name: 'delivery_info', label: 'Delivery Info' }
    ];

    useEffect(() => {
        const fetchDetails = async () => {
            if (request && request.contract_id) {
                setIsFetchingDetails(true);
                try {
                    console.log("Fetching contract details from: /contract/details/all for contract_id:", request.contract_id);
                    const res = await axiosInstance.get('/contract/details/all');
                    if (res.data && Array.isArray(res.data)) {
                        const matched = res.data.find(c => String(c.id) === String(request.contract_id));
                        setApiContractDetails(matched || null);
                    }
                } catch (err) {
                    console.log("Error fetching contract details", err);
                } finally {
                    setIsFetchingDetails(false);
                }
            }
        };

        fetchDetails();
    }, [request]);

    const handleConfirmAcknowledge = async (modalRemarks) => {
        if (!request) return;
        if (actionType === 'rejected' && !modalRemarks.trim()) {
            setAlertConfig({
                visible: true,
                title: "Required",
                message: "Please provide a reason for rejecting.",
                type: "warning",
                onConfirm: () => setAlertConfig(prev => ({ ...prev, visible: false }))
            });
            return;
        }

        // Hide confirm modal immediately to prevent overlap
        setConfirmModalVisible(false);

        try {
            setAcknowledgeLoading(true);
            const response = await axiosInstance.put(`/contract-amendment/${request.amendment_id}/respond`, {
                action: actionType,
                remarks: modalRemarks
            });

            if (response.data && response.data.success) {
                setAlertConfig({
                    visible: true,
                    title: "Success",
                    message: `Amendment request has been successfully ${actionType === 'accepted' ? 'accepted' : 'rejected'}.`,
                    type: "success",
                    onConfirm: () => {
                        setAlertConfig(prev => ({ ...prev, visible: false }));
                        dispatch(getAmendRequestsRequest());
                        navigation.goBack();
                    }
                });
            } else {
                setAlertConfig({
                    visible: true,
                    title: "Error",
                    message: response.data?.message || "Failed to respond to amendment request.",
                    type: "error",
                    onConfirm: () => {
                        setAlertConfig(prev => ({ ...prev, visible: false }));
                        dispatch(getAmendRequestsRequest());
                        navigation.goBack();
                    }
                });
            }
        } catch (err) {
            console.error("Error responding to amendment request:", err);
            setAlertConfig({
                visible: true,
                title: "Error",
                message: err.response?.data?.message || err.message || "Something went wrong.",
                type: "error",
                onConfirm: () => {
                    setAlertConfig(prev => ({ ...prev, visible: false }));
                    dispatch(getAmendRequestsRequest());
                    navigation.goBack();
                }
            });
        } finally {
            setAcknowledgeLoading(false);
        }
    };

    if (!request) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA', justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ ...FONTS.font }}>No amendment request selected.</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Amendment Review'}
            />

            {/* Tab Navigation fixed/sticky at the top */}
            <FilterTabs
                tabs={tabs}
                activeTab={activeTab}
                onTabPress={setActiveTab}
                containerStyle={{ backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', paddingVertical: 12 }}
                scrollContainerStyle={{ paddingHorizontal: 15 }}
            />

            <ScrollView
                contentContainerStyle={{ paddingBottom: 120 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[COLORS.primary]}
                    />
                }
            >
                {/* Top Info Card */}
                {(() => {
                    const isOverdue = request.approval_deadline && new Date(request.approval_deadline) < new Date();
                    const formattedDeadline = request.approval_deadline ? new Date(request.approval_deadline).toLocaleString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                    }) : 'N/A';
                    const totalChanges = request.fields ? request.fields.length : 0;

                    const getStatusColor = (status) => {
                        const s = String(status).toLowerCase();
                        if (s === 'approved' || s === 'accepted') return '#10B981';
                        if (s === 'rejected') return '#EF4444';
                        return '#F59E0B';
                    };

                    const getStatusBg = (status) => {
                        const s = String(status).toLowerCase();
                        if (s === 'approved' || s === 'accepted') return '#D1FAE5';
                        if (s === 'rejected') return '#FEE2E2';
                        return '#FEF3C7';
                    };

                    return (
                        <View style={{
                            backgroundColor: '#eef2fcff',
                            margin: 15,
                            borderRadius: 16,
                            padding: 18,
                            borderWidth: 1,
                            borderColor: '#E2E8F0',
                            gap: 16
                        }}>
                            {/* Header Section */}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                <View>
                                    <Text style={{ ...FONTS.h6, color: COLORS.title, fontWeight: '700', fontSize: 18 }}>{request.id}</Text>
                                    <Text style={{ ...FONTS.fontXs, color: '#64748B', marginTop: 2 }}>Ref: {request.contractId}</Text>
                                </View>
                                <View style={{
                                    backgroundColor: getStatusBg(request.status),
                                    paddingHorizontal: 12,
                                    paddingVertical: 6,
                                    borderRadius: 30,
                                    borderWidth: 1,
                                    borderColor: getStatusColor(request.status) + '20'
                                }}>
                                    <Text style={{
                                        ...FONTS.fontXs,
                                        fontWeight: '700',
                                        color: getStatusColor(request.status),
                                        fontSize: 12
                                    }}>{request.status}</Text>
                                </View>
                            </View>

                            <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

                            {/* Middle Info (Left: Dates, Right: Party Statuses) */}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                                {/* Left Side: Dates */}
                                <View style={{ flex: 1.2, gap: 8 }}>
                                    <View>
                                        <Text style={{ ...FONTS.fontXs, color: '#64748B', fontWeight: '500' }}>Requested at</Text>
                                        <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '600', marginTop: 2 }}>{request.date}</Text>
                                    </View>
                                    <View>
                                        <Text style={{ ...FONTS.fontXs, color: '#64748B', fontWeight: '500' }}>Deadline</Text>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2, flexWrap: 'wrap' }}>
                                            <Text style={{ ...FONTS.fontSm, color: isOverdue ? '#EF4444' : COLORS.title, fontWeight: '600' }}>{formattedDeadline}</Text>
                                            {isOverdue && (
                                                <View style={{
                                                    backgroundColor: '#FEE2E2',
                                                    paddingHorizontal: 6,
                                                    paddingVertical: 1,
                                                    borderRadius: 6,
                                                }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#EF4444', fontWeight: '700', fontSize: 8 }}>Overdue</Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                </View>

                                {/* Right Side: Party Statuses */}
                                <View style={{ flex: 1, flexDirection: 'row', gap: 8 }}>
                                    <View style={{ flex: 1, backgroundColor: '#FFFFFF', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
                                        <Text style={{ ...FONTS.fontXs, color: '#64748B', fontSize: 10, fontWeight: '700' }}>SELLER</Text>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                                            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: getStatusColor(request.seller_status) }} />
                                            <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: '#334155', textTransform: 'capitalize', fontSize: 11 }}>
                                                {request.seller_status || 'Pending'}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={{ flex: 1, backgroundColor: '#FFFFFF', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
                                        <Text style={{ ...FONTS.fontXs, color: '#64748B', fontSize: 10, fontWeight: '700' }}>BUYER</Text>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                                            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: getStatusColor(request.buyer_status) }} />
                                            <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: '#334155', textTransform: 'capitalize', fontSize: 11 }}>
                                                {request.buyer_status || 'Pending'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </View>

                            <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

                            {/* Role & Changes Info */}
                            <View style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                backgroundColor: '#F8FAFC',
                                borderWidth: 1,
                                borderColor: '#E2E8F0',
                                borderStyle: 'dashed',
                                padding: 12,
                                borderRadius: 12
                            }}>
                                <Text style={{ ...FONTS.fontXs, color: '#475569', fontWeight: '500' }}>
                                    Your Role: <Text style={{ color: '#0F172A', fontWeight: '700' }}>{request.my_role ? request.my_role.toUpperCase() : 'N/A'}</Text>
                                </Text>
                                <Text style={{ ...FONTS.fontXs, color: '#475569', fontWeight: '500' }}>
                                    Total Changes: <Text style={{ color: '#0F172A', fontWeight: '700' }}>{totalChanges}</Text>
                                </Text>
                            </View>
                        </View>
                    );
                })()}



                {/* Tab Contents Container */}
                <View style={{
                    backgroundColor: COLORS.white,
                    marginHorizontal: 15,
                    borderRadius: 16,
                    padding: 18,
                    borderWidth: 1,
                    borderColor: '#EAEAEA',
                    minHeight: 250
                }}>
                    {isFetchingDetails && activeTab !== 'revisions' ? (
                        <View style={{ height: 200, justifyContent: 'center', alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                        </View>
                    ) : (
                        <>
                            {/* REVISIONS TAB */}
                            {activeTab === 'revisions' && (
                                <View>
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 15 }}>
                                        <DetailItem label="Submission Date" value={request.date} />
                                        <DetailItem label="Contract Status" value={request.contract_status ? request.contract_status.replace(/_/g, ' ').toUpperCase() : 'AMENDMENT REQUESTED'} />
                                    </View>

                                    <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 13, marginBottom: 12 }}>REVISION DIFFERENCE:</Text>
                                    {request.fields && request.fields.length > 0 ? (
                                        request.fields.map((field, idx) => {
                                            const label = FIELD_META[field.field_name]?.label || field.field_name?.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Field';
                                            const oldVal = field.old_value !== null && field.old_value !== undefined ? String(field.old_value) : '—';
                                            const newVal = field.new_value !== null && field.new_value !== undefined ? String(field.new_value) : '—';
                                            return (
                                                <DiffBadge key={idx} label={label.toUpperCase()} original={oldVal} amended={newVal} />
                                            );
                                        })
                                    ) : (
                                        <View style={{ gap: 8 }}>
                                            <DiffBadge label="CONTRACT PRICE" original={request.originalPrice} amended={request.amendedPrice} />
                                            <DiffBadge label="CONTRACT QUANTITY" original={request.originalQty} amended={request.amendedQty} />
                                        </View>
                                    )}
                                </View>
                            )}

                            {/* BASIC INFO TAB */}
                            {activeTab === 'basic_info' && apiContractDetails && (
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                    <DetailItem label="Qty/Quality Final At" value={apiContractDetails.quantity_quality_final_at || 'N/A'} />
                                    <DetailItem label="Payment Term" value={apiContractDetails.payment_term || 'N/A'} fullWidth />
                                    <DetailItem label="Other Terms" value={apiContractDetails.others_terms || 'N/A'} fullWidth />
                                </View>
                            )}

                            {/* PARTY INFO TAB */}
                            {activeTab === 'party_info' && apiContractDetails && (
                                <View style={{ gap: 15 }}>
                                    <View style={{ backgroundColor: '#f8fafc', padding: 14, borderRadius: 12 }}>
                                        <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.title, marginBottom: 10 }}>Seller Details</Text>
                                        <DetailItem label="Seller Name" value={apiContractDetails.seller_name || 'N/A'} fullWidth />
                                        <DetailItem label="Representative" value={apiContractDetails.seller_representative_name || 'N/A'} fullWidth />
                                        <DetailItem label="Seller Broker" value={apiContractDetails.seller_broker_name || 'N/A'} fullWidth />
                                        <DetailItem label="Brokerage Amount" value={`${apiContractDetails.seller_brokerage_amount || '0'} ${apiContractDetails.seller_brokerage_amount_unit || ''}`} fullWidth />
                                    </View>
                                    <View style={{ backgroundColor: '#f8fafc', padding: 14, borderRadius: 12 }}>
                                        <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.title, marginBottom: 10 }}>Buyer Details</Text>
                                        <DetailItem label="Buyer Name" value={apiContractDetails.buyer_name || 'N/A'} fullWidth />
                                        <DetailItem label="Representative" value={apiContractDetails.buyer_representative_name || 'N/A'} fullWidth />
                                        <DetailItem label="Buyer Broker" value={apiContractDetails.buyer_broker_name || 'N/A'} fullWidth />
                                        <DetailItem label="Brokerage Amount" value={`${apiContractDetails.buyer_brokerage_amount || '0'} ${apiContractDetails.buyer_brokerage_amount_unit || ''}`} fullWidth />
                                    </View>
                                </View>
                            )}

                            {/* COMMODITY TAB */}
                            {activeTab === 'commodity' && apiContractDetails && (
                                <View style={{ gap: 10 }}>
                                    {apiContractDetails.commodityDetails && apiContractDetails.commodityDetails.length > 0 ? (
                                        apiContractDetails.commodityDetails.map((cmd, idx) => (
                                            <View key={idx} style={{ backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#eef2f6', borderRadius: 12, padding: 14 }}>
                                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                                                    <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.primary, flex: 1 }}>{cmd.commodity_name || 'N/A'}</Text>
                                                    <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.title }}>{cmd.price ? `₹${cmd.price} / ${cmd.price_unit}` : 'N/A'}</Text>
                                                </View>
                                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 8 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#6b7280' }}>Variety: <Text style={{ color: COLORS.title, fontWeight: '600' }}>{cmd.commodity_variety_name || 'N/A'}</Text></Text>
                                                    <Text style={{ ...FONTS.fontXs, color: '#6b7280' }}> | Subcategory: <Text style={{ color: COLORS.title, fontWeight: '600' }}>{cmd.commodity_subcategory_name || 'N/A'}</Text></Text>
                                                </View>
                                                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#6b7280' }}>Qty: <Text style={{ color: COLORS.title, fontWeight: '600' }}>{cmd.quantity} {cmd.quantity_unit}</Text></Text>
                                                    <Text style={{ ...FONTS.fontXs, color: '#6b7280' }}>Tolerance: <Text style={{ color: COLORS.title, fontWeight: '600' }}>{cmd.quantity_tolerance || 0}%</Text></Text>
                                                </View>
                                            </View>
                                        ))
                                    ) : (
                                        <Text style={{ ...FONTS.fontSm, color: '#6b7280', textAlign: 'center', marginTop: 20 }}>No commodities found.</Text>
                                    )}
                                </View>
                            )}

                            {/* DELIVERY INFO TAB */}
                            {activeTab === 'delivery_info' && apiContractDetails && (
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                    <DetailItem label="Delivery Period From" value={apiContractDetails.delivery_period_from ? new Date(apiContractDetails.delivery_period_from).toLocaleDateString('en-IN') : 'N/A'} />
                                    <DetailItem label="Delivery Period To" value={apiContractDetails.delivery_period_to ? new Date(apiContractDetails.delivery_period_to).toLocaleDateString('en-IN') : 'N/A'} />
                                    <DetailItem label="Delivery Basis" value={apiContractDetails.delivery_basis || 'N/A'} />
                                    <DetailItem label="Transportation By" value={apiContractDetails.transportation_by || 'N/A'} />
                                    <DetailItem label="Origin" value={apiContractDetails.origin || 'N/A'} fullWidth />
                                    <DetailItem label="Destination" value={apiContractDetails.destination || 'N/A'} fullWidth />
                                </View>
                            )}

                            {/* Empty State when no API data for a tab */}
                            {activeTab !== 'revisions' && !apiContractDetails && (
                                <View style={{ height: 150, justifyContent: 'center', alignItems: 'center' }}>
                                    <Text style={{ ...FONTS.fontSm, color: '#6b7280' }}>Details not available for this contract.</Text>
                                </View>
                            )}
                        </>
                    )}
                </View>
            </ScrollView>

            {/* Footer action bar */}
            {request.action_needed && request.status === "Pending Approval" && (
                <View style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    backgroundColor: COLORS.white,
                    borderTopWidth: 1,
                    borderColor: '#EAEAEA',
                    padding: 15,
                    elevation: 10,
                    shadowColor: COLORS.title,
                    shadowOffset: { width: 0, height: -4 },
                    shadowOpacity: 0.05,
                    shadowRadius: 5,
                }}>
                    <View style={{ flexDirection: 'row', gap: 12 }}>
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
                            onPress={() => {
                                setActionType('rejected');
                                setConfirmModalVisible(true);
                            }}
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
                                elevation: 5
                            }}
                            onPress={() => {
                                setActionType('accepted');
                                setConfirmModalVisible(true);
                            }}
                        >
                            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Approve Revision</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            <AmendConfirmModal
                visible={confirmModalVisible}
                actionType={actionType}
                contractNumber={request.contractId}
                date={request.date}
                seller={request.seller}
                buyer={request.buyer}
                isLoading={acknowledgeLoading}
                onConfirm={handleConfirmAcknowledge}
                onCancel={() => {
                    setConfirmModalVisible(false);
                    setActionType(null);
                }}
            />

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

export default AmendRequestDetails;
