import React from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View, ActivityIndicator, RefreshControl, Modal, TouchableWithoutFeedback, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// @ts-ignore
import Header from '../../../layout/Header';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
// @ts-ignore
import CustomAlert from '../../../components/Modal/CustomAlert';
import { COLORS, FONTS } from '../../../constants/theme';
import { styles } from './styles';
import { CancelRequestUIProps, CancelRequestItem } from './types';

const TypedHeader = Header as any;
const TypedFeather = Feather as any;
const TypedCustomAlert = CustomAlert as any;

const DetailItem: React.FC<{ label: string; value: string; fullWidth?: boolean }> = ({ label, value, fullWidth = false }) => {
    return (
        <View style={[styles.detailItemContainer, { width: fullWidth ? '100%' : '48%' }]}>
            <Text style={styles.detailItemLabel}>{label}</Text>
            <Text style={styles.detailItemValue}>{value}</Text>
        </View>
    );
};

export const CancelRequestUI: React.FC<CancelRequestUIProps> = ({
    searchText,
    setSearchText,
    refreshing,
    onRefresh,
    filteredRequests,
    isLoading,
    stats,
    modalVisible,
    selectedRequest,
    slideAnim,
    actionType,
    setActionType,
    remarks,
    setRemarks,
    acknowledgeLoading,
    alertConfig,
    openModal,
    closeModal,
    handleConfirmAcknowledge,
}) => {
    const getStatusColor = (status: string) => {
        const s = String(status).toLowerCase();
        if (s === 'approved' || s === 'accepted') return '#0ab39c';
        if (s === 'rejected') return '#f46a6a';
        return '#ffb020';
    };

    const getStatusBg = (status: string) => {
        const s = String(status).toLowerCase();
        if (s === 'approved' || s === 'accepted') return '#e6f9f6';
        if (s === 'rejected') return '#fff0f0';
        return '#fff9e6';
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <TypedHeader
                titleLeft
                leftIcon={'back'}
                title={'Contract Cancellations'}
            />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            >
                <View style={styles.container}>

                    {/* Headline */}
                    <View style={styles.headlineContainer}>
                        <Text style={styles.headlineTitle}>Cancel Request Hub</Text>
                        <Text style={styles.headlineSubtitle}>Manage contract dissolution requests, compensation, and approvals.</Text>
                    </View>

                    {/* Quick Stats Panel */}
                    <View style={styles.statsContainer}>
                        {[
                            { label: "Total CRs", val: stats.total, color: COLORS.primary, bg: COLORS.primaryLight },
                            { label: "Pending", val: stats.pending, color: '#FFB020', bg: '#FFF7E6' },
                            { label: "Approved", val: stats.approved, color: '#00BA88', bg: '#E6F7ED' },
                            { label: "Rejected", val: stats.rejected, color: COLORS.danger, bg: '#FFF0F5' }
                        ].map((stat, i) => (
                            <View key={i} style={[styles.statCard, { backgroundColor: stat.bg }]}>
                                <Text style={styles.statLabel}>{stat.label}</Text>
                                <Text style={[styles.statValue, { color: stat.color }]}>{stat.val}</Text>
                            </View>
                        ))}
                    </View>

                    {/* Search Bar */}
                    <View style={styles.searchContainer}>
                        <TypedFeather name="search" size={20} color={COLORS.primary} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search by ID, Contract, Buyer or Seller..."
                            placeholderTextColor={COLORS.label}
                            value={searchText}
                            onChangeText={setSearchText}
                        />
                    </View>

                    {/* List */}
                    {isLoading && !refreshing ? (
                        <View style={styles.loadingBlock}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={styles.loadingText}>Loading requests...</Text>
                        </View>
                    ) : filteredRequests.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <TypedFeather name="folder-minus" size={48} color={COLORS.primary} style={styles.emptyIcon} />
                            <Text style={styles.emptyTitle}>No Cancellation Requests</Text>
                            <Text style={styles.emptySubtitle}>No cancellation records found matching your filters.</Text>
                        </View>
                    ) : (
                        filteredRequests.map((req: CancelRequestItem) => {
                            const isPending = req.status === "Pending";
                            return (
                                <View key={req.id} style={styles.card}>
                                    <View style={styles.cardHeader}>
                                        <View style={{ flex: 1, marginRight: 8 }}>
                                            <Text style={styles.cardTitle}>{req.id}</Text>
                                            <Text style={styles.cardSubtitle}>
                                                Contract: {req.contractId} {req.contract_id ? `(ID #${req.contract_id})` : ''}
                                            </Text>
                                        </View>
                                        <View style={{ alignItems: 'flex-end', gap: 6 }}>
                                            <View style={styles.tagContainer}>
                                                {req.action_needed && (
                                                    <View style={styles.actionNeededTag}>
                                                        <Text style={styles.actionNeededText}>Action Req.</Text>
                                                    </View>
                                                )}
                                                <View style={[styles.roleTag, {
                                                    backgroundColor: req.my_role === 'seller' ? '#eef0fb' : '#e6f9f6',
                                                    borderColor: req.my_role === 'seller' ? '#556ee640' : '#0ab39c40'
                                                }]}>
                                                    <Text style={[styles.roleText, { color: req.my_role === 'seller' ? '#556ee6' : '#0ab39c' }]}>
                                                        {req.my_role}
                                                    </Text>
                                                </View>
                                            </View>

                                            <View style={styles.partyTagsRow}>
                                                <View style={[styles.partyTag, {
                                                    backgroundColor: getStatusBg(req.seller_status),
                                                    borderColor: getStatusColor(req.seller_status) + '30'
                                                }]}>
                                                    <Text style={[styles.partyTagText, { color: getStatusColor(req.seller_status) }]}>
                                                        Seller: {req.seller_status}
                                                    </Text>
                                                </View>
                                                <View style={[styles.partyTag, {
                                                    backgroundColor: getStatusBg(req.buyer_status),
                                                    borderColor: getStatusColor(req.buyer_status) + '30'
                                                }]}>
                                                    <Text style={[styles.partyTagText, { color: getStatusColor(req.buyer_status) }]}>
                                                        Buyer: {req.buyer_status}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                    </View>

                                    <View style={styles.cardDetails}>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Consignor (Seller):</Text>
                                            <Text style={styles.detailValue}>{req.seller}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Consignee (Buyer):</Text>
                                            <Text style={styles.detailValue}>{req.buyer}</Text>
                                        </View>
                                        <View style={styles.detailRowAlign}>
                                            <Text style={styles.detailLabel}>Contract Status:</Text>
                                            <View style={styles.contractStatusBadge}>
                                                <Text style={styles.contractStatusText}>
                                                    {req.contract_status ? req.contract_status.replace(/_/g, ' ') : 'Cancellation Requested'}
                                                </Text>
                                            </View>
                                        </View>
                                        <View style={styles.detailRowAlign}>
                                            <Text style={styles.detailLabel}>Requested On:</Text>
                                            <Text style={styles.detailValueDate}>{req.date}</Text>
                                        </View>
                                        <View style={styles.detailRowTop}>
                                            <Text style={styles.detailLabel}>Reason:</Text>
                                            <Text style={styles.detailValueReason} numberOfLines={2}>{req.reason}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.btnActionsRow}>
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            onPress={() => openModal(req)}
                                            style={styles.reviewBtn}
                                        >
                                            <TypedFeather name="eye" size={14} color={COLORS.primary} />
                                            <Text style={styles.reviewBtnText}>Review Request</Text>
                                        </TouchableOpacity>

                                        {req.action_needed && isPending && (
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                onPress={() => {
                                                    setActionType('accepted');
                                                    openModal(req);
                                                }}
                                                style={styles.approveBtn}
                                            >
                                                <TypedFeather name="check" size={14} color={COLORS.white} />
                                                <Text style={styles.approveBtnText}>Acknowledge</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                            );
                        })
                    )}
                </View>
            </ScrollView>

            {/* Sliding Drawer Modal */}
            <Modal
                transparent
                visible={modalVisible}
                animationType="none"
                onRequestClose={closeModal}
            >
                <View style={styles.modalOverlay}>
                    <TouchableWithoutFeedback onPress={closeModal}>
                        <View style={styles.backdrop} />
                    </TouchableWithoutFeedback>

                    <Animated.View style={[
                        styles.drawerContainer,
                        { transform: [{ translateX: slideAnim }] }
                    ]}>
                        {/* Drawer Header */}
                        <View style={styles.drawerHeader}>
                            <Text style={styles.drawerTitle} numberOfLines={1}>
                                {selectedRequest ? selectedRequest.id : 'Review Request'}
                            </Text>
                            <TouchableOpacity onPress={closeModal} style={styles.closeBtn}>
                                <TypedFeather name="x" size={22} color={COLORS.title} />
                            </TouchableOpacity>
                        </View>

                        {/* Drawer Body Scroll */}
                        <ScrollView contentContainerStyle={styles.drawerScroll} showsVerticalScrollIndicator={false}>
                            {selectedRequest && (
                                <View>
                                    {/* Section 1: Basic Contract Info */}
                                    <Text style={styles.drawerSectionTitle}>Contract Reference</Text>
                                    <View style={styles.drawerDetailsBox}>
                                        <View style={styles.drawerRow}>
                                            <DetailItem label="Contract Number" value={selectedRequest.contractId} />
                                            <DetailItem label="Contract ID" value={String(selectedRequest.contract_id || 'N/A')} />
                                        </View>
                                        <DetailItem label="Commodity Details" value={selectedRequest.commodity} fullWidth />
                                        <View style={styles.drawerRow}>
                                            <DetailItem label="Seller Name" value={selectedRequest.seller} />
                                            <DetailItem label="Buyer Name" value={selectedRequest.buyer} />
                                        </View>
                                    </View>

                                    {/* Section 2: Cancellation Spec */}
                                    <Text style={styles.drawerSectionTitle}>Cancellation Specs</Text>
                                    <View style={styles.drawerDetailsBox}>
                                        <View style={styles.drawerRow}>
                                            <DetailItem label="Compensation Amt" value={selectedRequest.cancellationAmount} />
                                            <DetailItem label="Payable By" value={selectedRequest.payableBy} />
                                        </View>
                                        <DetailItem label="Requested At" value={selectedRequest.date} fullWidth />
                                    </View>

                                    {/* Section 3: Reason Statement */}
                                    <Text style={styles.drawerSectionTitle}>Reason Statement</Text>
                                    <View style={styles.reasonBox}>
                                        <Text style={styles.reasonLabel}>DISSOLUTION GROUND</Text>
                                        <Text style={styles.reasonValue}>{selectedRequest.reason}</Text>
                                    </View>

                                    {/* Section 4: Current Approval Statuses */}
                                    <Text style={styles.drawerSectionTitle}>Party Review Sign-offs</Text>
                                    <View style={styles.drawerDetailsBox}>
                                        <View style={styles.statusLineRow}>
                                            <Text style={styles.statusLabel}>Seller (Consignor) Status:</Text>
                                            <View style={[styles.statusDot, { backgroundColor: getStatusColor(selectedRequest.seller_status) }]} />
                                            <Text style={[styles.statusText, { color: getStatusColor(selectedRequest.seller_status) }]}>
                                                {selectedRequest.seller_status}
                                            </Text>
                                        </View>
                                        <View style={styles.statusLineRow}>
                                            <Text style={styles.statusLabel}>Buyer (Consignee) Status:</Text>
                                            <View style={[styles.statusDot, { backgroundColor: getStatusColor(selectedRequest.buyer_status) }]} />
                                            <Text style={[styles.statusText, { color: getStatusColor(selectedRequest.buyer_status) }]}>
                                                {selectedRequest.buyer_status}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Section 5: Response action panel */}
                                    {selectedRequest.action_needed && selectedRequest.status === 'Pending' && (
                                        <View style={styles.actionBlock}>
                                            <Text style={styles.drawerSectionTitle}>Your Response</Text>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>
                                                Action needed for role: <Text style={{ color: COLORS.title, fontWeight: '700', textTransform: 'uppercase' }}>{selectedRequest.my_role}</Text>
                                            </Text>

                                            <TextInput
                                                style={styles.remarksInput}
                                                placeholder="Write any remarks or reason for rejection here..."
                                                placeholderTextColor={COLORS.label}
                                                multiline
                                                numberOfLines={3}
                                                value={remarks}
                                                onChangeText={setRemarks}
                                            />

                                            {acknowledgeLoading ? (
                                                <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 15 }} />
                                            ) : (
                                                <View style={styles.actionBtnRow}>
                                                    <TouchableOpacity
                                                        activeOpacity={0.8}
                                                        onPress={() => {
                                                            setActionType('rejected');
                                                            handleConfirmAcknowledge();
                                                        }}
                                                        style={styles.drawerRejectBtn}
                                                    >
                                                        <Text style={styles.drawerRejectText}>Reject</Text>
                                                    </TouchableOpacity>
                                                    <TouchableOpacity
                                                        activeOpacity={0.8}
                                                        onPress={() => {
                                                            setActionType('accepted');
                                                            handleConfirmAcknowledge();
                                                        }}
                                                        style={styles.drawerApproveBtn}
                                                    >
                                                        <Text style={styles.drawerApproveText}>Acknowledge</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            )}
                                        </View>
                                    )}
                                </View>
                            )}
                        </ScrollView>
                    </Animated.View>
                </View>
            </Modal>

            <TypedCustomAlert
                visible={alertConfig.visible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onConfirm={alertConfig.onConfirm}
            />
        </SafeAreaView>
    );
};
