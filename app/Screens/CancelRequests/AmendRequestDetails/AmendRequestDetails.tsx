import React from 'react';
import { ScrollView, Text, TouchableOpacity, View, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// @ts-ignore
import Header from '../../../layout/Header';
// @ts-ignore
import FilterTabs from '../../../components/Filter/FilterTabs';
// @ts-ignore
import CustomAlert from '../../../components/Modal/CustomAlert';
import { COLORS } from '../../../constants/theme';
import DetailItem from './components/DetailItem';
import DiffBadge from './components/DiffBadge';
// @ts-ignore
import AmendConfirmModal from '../AmendConfirmModal';
import { styles } from './styles';
import { AmendRequest, ApiContractDetails } from './types';

interface AmendRequestDetailsUIProps {
    request: AmendRequest;
    activeTab: string;
    setActiveTab: (tab: string) => void;
    apiContractDetails: ApiContractDetails | null;
    isFetchingDetails: boolean;
    refreshing: boolean;
    onRefresh: () => Promise<void>;
    actionType: 'accepted' | 'rejected' | null;
    setActionType: (type: 'accepted' | 'rejected' | null) => void;
    confirmModalVisible: boolean;
    setConfirmModalVisible: (visible: boolean) => void;
    acknowledgeLoading: boolean;
    handleConfirmAcknowledge: (remarks: string) => Promise<void>;
    alertConfig: {
        visible: boolean;
        title: string;
        message: string;
        type: string;
        onConfirm: () => void;
    };
}

const FIELD_META: Record<string, { label: string }> = {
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

export const AmendRequestDetailsUI: React.FC<AmendRequestDetailsUIProps> = ({
    request,
    activeTab,
    setActiveTab,
    apiContractDetails,
    isFetchingDetails,
    refreshing,
    onRefresh,
    actionType,
    setActionType,
    confirmModalVisible,
    setConfirmModalVisible,
    acknowledgeLoading,
    handleConfirmAcknowledge,
    alertConfig,
}) => {
    const tabs = [
        { name: 'revisions', label: 'Revisions' },
        { name: 'basic_info', label: 'Basic Info' },
        { name: 'party_info', label: 'Party Info' },
        { name: 'commodity', label: 'Commodity' },
        { name: 'delivery_info', label: 'Delivery Info' }
    ];

    const isOverdue = request.approval_deadline && new Date(request.approval_deadline) < new Date();
    const formattedDeadline = request.approval_deadline ? new Date(request.approval_deadline).toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }) : 'N/A';
    const totalChanges = request.fields ? request.fields.length : 0;

    const getStatusColor = (status: string) => {
        const s = String(status).toLowerCase();
        if (s === 'approved' || s === 'accepted') return '#10B981';
        if (s === 'rejected') return '#EF4444';
        return '#F59E0B';
    };

    const getStatusBg = (status: string) => {
        const s = String(status).toLowerCase();
        if (s === 'approved' || s === 'accepted') return '#D1FAE5';
        if (s === 'rejected') return '#FEE2E2';
        return '#FEF3C7';
    };

    return (
        <SafeAreaView style={styles.container}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Amendment Review'}
            />

            <FilterTabs
                tabs={tabs}
                activeTab={activeTab}
                onTabPress={setActiveTab}
                containerStyle={{ backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', paddingVertical: 12 }}
                scrollContainerStyle={{ paddingHorizontal: 15 }}
            />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[COLORS.primary]}
                    />
                }
            >
                {/* Top Info Card */}
                <View style={styles.infoCard}>
                    <View style={styles.infoCardHeader}>
                        <View>
                            <Text style={{ ...styles.boldValue, fontSize: 18 }}>{request.id}</Text>
                            <Text style={styles.infoCardRef}>Ref: {request.contractId}</Text>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusBg(request.status), borderColor: getStatusColor(request.status) + '20' }]}>
                            <Text style={[styles.statusBadgeText, { color: getStatusColor(request.status) }]}>{request.status}</Text>
                        </View>
                    </View>

                    <View style={styles.separator} />

                    <View style={styles.middleInfo}>
                        <View style={styles.datesContainer}>
                            <View>
                                <Text style={styles.dateLabel}>Requested at</Text>
                                <Text style={styles.dateValue}>{request.date}</Text>
                            </View>
                            <View>
                                <Text style={styles.dateLabel}>Deadline</Text>
                                <View style={styles.deadlineWrapper}>
                                    <Text style={[styles.dateValue, isOverdue ? { color: '#EF4444' } : {}]}>{formattedDeadline}</Text>
                                    {isOverdue && (
                                        <View style={styles.overdueBadge}>
                                            <Text style={styles.overdueText}>Overdue</Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                        </View>

                        <View style={styles.partiesContainer}>
                            <View style={styles.partyBox}>
                                <Text style={styles.partyLabel}>SELLER</Text>
                                <View style={styles.partyStatusWrapper}>
                                    <View style={[styles.partyStatusDot, { backgroundColor: getStatusColor(request.seller_status || 'Pending') }]} />
                                    <Text style={styles.partyStatusText}>
                                        {request.seller_status || 'Pending'}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.partyBox}>
                                <Text style={styles.partyLabel}>BUYER</Text>
                                <View style={styles.partyStatusWrapper}>
                                    <View style={[styles.partyStatusDot, { backgroundColor: getStatusColor(request.buyer_status || 'Pending') }]} />
                                    <Text style={styles.partyStatusText}>
                                        {request.buyer_status || 'Pending'}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    <View style={styles.separator} />

                    <View style={styles.roleCard}>
                        <Text style={styles.roleText}>
                            Your Role: <Text style={styles.boldValue}>{request.my_role ? request.my_role.toUpperCase() : 'N/A'}</Text>
                        </Text>
                        <Text style={styles.roleText}>
                            Total Changes: <Text style={styles.boldValue}>{totalChanges}</Text>
                        </Text>
                    </View>
                </View>

                {/* Tab Contents Container */}
                <View style={styles.tabContentContainer}>
                    {isFetchingDetails && activeTab !== 'revisions' ? (
                        <View style={{ height: 200, justifyContent: 'center', alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                        </View>
                    ) : (
                        <>
                            {activeTab === 'revisions' && (
                                <View>
                                    <View style={styles.tabContentRow}>
                                        <DetailItem label="Submission Date" value={request.date} />
                                        <DetailItem label="Contract Status" value={request.contract_status ? request.contract_status.replace(/_/g, ' ').toUpperCase() : 'AMENDMENT REQUESTED'} />
                                    </View>

                                    <Text style={styles.revisionTitle}>REVISION DIFFERENCE:</Text>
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
                                            <DiffBadge label="CONTRACT PRICE" original={String(request.originalPrice || '—')} amended={String(request.amendedPrice || '—')} />
                                            <DiffBadge label="CONTRACT QUANTITY" original={String(request.originalQty || '—')} amended={String(request.amendedQty || '—')} />
                                        </View>
                                    )}
                                </View>
                            )}

                            {activeTab === 'basic_info' && apiContractDetails && (
                                <View style={styles.tabContentRow}>
                                    <DetailItem label="Qty/Quality Final At" value={apiContractDetails.quantity_quality_final_at || 'N/A'} />
                                    <DetailItem label="Payment Term" value={apiContractDetails.payment_term || 'N/A'} fullWidth />
                                    <DetailItem label="Other Terms" value={apiContractDetails.others_terms || 'N/A'} fullWidth />
                                </View>
                            )}

                            {activeTab === 'party_info' && apiContractDetails && (
                                <View style={styles.partyInfoGap}>
                                    <View style={styles.partyDetailBlock}>
                                        <Text style={styles.partyBlockTitle}>Seller Details</Text>
                                        <DetailItem label="Seller Name" value={apiContractDetails.seller_name || 'N/A'} fullWidth />
                                        <DetailItem label="Representative" value={apiContractDetails.seller_representative_name || 'N/A'} fullWidth />
                                        <DetailItem label="Seller Broker" value={apiContractDetails.seller_broker_name || 'N/A'} fullWidth />
                                        <DetailItem label="Brokerage Amount" value={`${apiContractDetails.seller_brokerage_amount || '0'} ${apiContractDetails.seller_brokerage_amount_unit || ''}`} fullWidth />
                                    </View>
                                    <View style={styles.partyDetailBlock}>
                                        <Text style={styles.partyBlockTitle}>Buyer Details</Text>
                                        <DetailItem label="Buyer Name" value={apiContractDetails.buyer_name || 'N/A'} fullWidth />
                                        <DetailItem label="Representative" value={apiContractDetails.buyer_representative_name || 'N/A'} fullWidth />
                                        <DetailItem label="Buyer Broker" value={apiContractDetails.buyer_broker_name || 'N/A'} fullWidth />
                                        <DetailItem label="Brokerage Amount" value={`${apiContractDetails.buyer_brokerage_amount || '0'} ${apiContractDetails.buyer_brokerage_amount_unit || ''}`} fullWidth />
                                    </View>
                                </View>
                            )}

                            {activeTab === 'commodity' && apiContractDetails && (
                                <View style={styles.commodityContainer}>
                                    {apiContractDetails.commodityDetails && apiContractDetails.commodityDetails.length > 0 ? (
                                        apiContractDetails.commodityDetails.map((cmd, idx) => (
                                            <View key={idx} style={styles.commodityCard}>
                                                <View style={styles.commodityHeader}>
                                                    <Text style={styles.commodityName}>{cmd.commodity_name || 'N/A'}</Text>
                                                    <Text style={styles.commodityPrice}>{cmd.price ? `₹${cmd.price} / ${cmd.price_unit}` : 'N/A'}</Text>
                                                </View>
                                                <View style={styles.commodityMetaRow}>
                                                    <Text style={styles.commodityMetaText}>Variety: <Text style={styles.commodityBoldVal}>{cmd.commodity_variety_name || 'N/A'}</Text></Text>
                                                    <Text style={styles.commodityMetaText}> | Subcategory: <Text style={styles.commodityBoldVal}>{cmd.commodity_subcategory_name || 'N/A'}</Text></Text>
                                                </View>
                                                <View style={styles.commodityFooterRow}>
                                                    <Text style={styles.commodityMetaText}>Qty: <Text style={styles.commodityBoldVal}>{cmd.quantity} {cmd.quantity_unit}</Text></Text>
                                                    <Text style={styles.commodityMetaText}>Tolerance: <Text style={styles.commodityBoldVal}>{cmd.quantity_tolerance || 0}%</Text></Text>
                                                </View>
                                            </View>
                                        ))
                                    ) : (
                                        <Text style={styles.noDataText}>No commodities found.</Text>
                                    )}
                                </View>
                            )}

                            {activeTab === 'delivery_info' && apiContractDetails && (
                                <View style={styles.tabContentRow}>
                                    <DetailItem label="Delivery Period From" value={apiContractDetails.delivery_period_from ? new Date(apiContractDetails.delivery_period_from).toLocaleDateString('en-IN') : 'N/A'} />
                                    <DetailItem label="Delivery Period To" value={apiContractDetails.delivery_period_to ? new Date(apiContractDetails.delivery_period_to).toLocaleDateString('en-IN') : 'N/A'} />
                                    <DetailItem label="Delivery Basis" value={apiContractDetails.delivery_basis || 'N/A'} />
                                    <DetailItem label="Transportation By" value={apiContractDetails.transportation_by || 'N/A'} />
                                    <DetailItem label="Origin" value={apiContractDetails.origin || 'N/A'} fullWidth />
                                    <DetailItem label="Destination" value={apiContractDetails.destination || 'N/A'} fullWidth />
                                </View>
                            )}

                            {activeTab !== 'revisions' && !apiContractDetails && (
                                <View style={{ height: 150, justifyContent: 'center', alignItems: 'center' }}>
                                    <Text style={styles.noDataText}>Details not available for this contract.</Text>
                                </View>
                            )}
                        </>
                    )}
                </View>
            </ScrollView>

            {request.action_needed && request.status === "Pending Approval" && (
                <View style={styles.footerContainer}>
                    <View style={styles.footerButtons}>
                        <TouchableOpacity
                            activeOpacity={0.8}
                            style={styles.rejectButton}
                            onPress={() => {
                                setActionType('rejected');
                                setConfirmModalVisible(true);
                            }}
                        >
                            <Text style={styles.rejectButtonText}>Reject</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            activeOpacity={0.8}
                            style={styles.approveButton}
                            onPress={() => {
                                setActionType('accepted');
                                setConfirmModalVisible(true);
                            }}
                        >
                            <Text style={styles.approveButtonText}>Approve Revision</Text>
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

            {/* @ts-ignore */}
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
