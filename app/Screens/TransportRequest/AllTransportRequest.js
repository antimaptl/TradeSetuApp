import React, { useState, useMemo } from 'react';
import {
    StyleSheet, Text, View, ScrollView, TouchableOpacity,
    TextInput, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import axiosInstance from '../../services/api/axiosInstance';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import CustomAlert from '../../components/Modal/CustomAlert';

// ─── Status Config ─────────────────────────────────────────────────────────────

const STATUS_CONFIG = {
    draft:             { color: COLORS.label,    bg: COLORS.grayBackground, text: 'Draft' },
    pending:           { color: COLORS.info,     bg: COLORS.blueAlertBg,    text: 'Pending' },
    proposal_received: { color: COLORS.warning,  bg: COLORS.orangeBg,       text: 'Proposals Received' },
    negotiating:       { color: '#fd7e14',       bg: '#fff3e0',              text: 'Negotiating' },
    accepted:          { color: '#0ab39c',       bg: '#E0F5F1',              text: 'Accepted' },
    completed:         { color: COLORS.success,  bg: COLORS.successLight,   text: 'Completed' },
    cancelled:         { color: COLORS.danger,   bg: COLORS.dangerLight,    text: 'Cancelled' },
};

const getStatusCfg = (s) =>
    STATUS_CONFIG[(s || '').toLowerCase()] || { color: COLORS.label, bg: COLORS.grayBackground, text: s || 'N/A' };

const fmtDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
        return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return dateStr; }
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const InfoChip = ({ icon, label, value, color }) => (
    <View style={styles.chipWrap}>
        <View style={[styles.chipIconBox, { backgroundColor: color + '18' }]}>
            <Feather name={icon} size={10} color={color} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.chipLabel}>{label}</Text>
            <Text style={styles.chipValue} numberOfLines={1}>{value || '—'}</Text>
        </View>
    </View>
);

const StatPill = ({ value, label, color }) => (
    <View style={[styles.statPill, { backgroundColor: color + '15' }]}>
        <Text style={[styles.statPillValue, { color }]}>{value}</Text>
        <Text style={[styles.statPillLabel, { color }]}>{label}</Text>
    </View>
);

const RequestCard = ({ request, onView, onCancel }) => {
    const cfg = getStatusCfg(request.status);
    const createdDate  = fmtDate(request.created_at);
    const loadingDate  = fmtDate(request.loading_date);
    const transportersInvited = request.transporters_invited || request.transporter_count || 0;
    const proposalsReceived =
        (request.proposals_received ?? request.proposal_count ??
        (Array.isArray(request.proposals) ? request.proposals.length : 0)) || 0;
    const canCancel   = request.status !== 'completed' && request.status !== 'cancelled';
    const hasProposals = proposalsReceived > 0;

    let commodityName = '—';
    try {
        const details = typeof request.commodity_details === 'string'
            ? JSON.parse(request.commodity_details)
            : (request.commodity_details || []);
        commodityName = details[0]?.commodity_name || request.commodity_name || '—';
    } catch { commodityName = request.commodity_name || '—'; }

    return (
        <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, styles.card, { borderLeftColor: cfg.color }]}>

            {/* ── Header ── */}
            <View style={styles.cardHeader}>
                <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[FONTS.h6, styles.reqNumber]}>
                        {request.request_number || `REQ-${request.id}`}
                    </Text>
                    {request.contract_number && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                            <Feather name="file-text" size={10} color={COLORS.label} />
                            <Text style={[FONTS.fontXs, { color: COLORS.label }]}>{request.contract_number}</Text>
                        </View>
                    )}
                </View>
                <View style={{ alignItems: 'flex-end', gap: 5 }}>
                    <View style={[styles.statusPill, { backgroundColor: cfg.bg }]}>
                        <View style={[styles.statusDot, { backgroundColor: cfg.color }]} />
                        <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.text}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                        <Feather name="calendar" size={9} color={COLORS.label} />
                        <Text style={[FONTS.fontXs, { color: COLORS.label, fontSize: 10 }]}>{createdDate}</Text>
                    </View>
                </View>
            </View>

            {/* ── Route Banner ── */}
            <View style={styles.routeBanner}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 }}>
                    <View style={styles.originDot} />
                    <Text style={[FONTS.fontSm, styles.routeText]} numberOfLines={1}>
                        {request.origin || 'Origin N/A'}
                    </Text>
                </View>
                <View style={styles.routeArrow}>
                    <View style={styles.routeLine} />
                    <Feather name="arrow-right" size={14} color={COLORS.label} />
                    <View style={styles.routeLine} />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, minWidth: 0, justifyContent: 'flex-end' }}>
                    <Text style={[FONTS.fontSm, styles.routeText, { textAlign: 'right' }]} numberOfLines={1}>
                        {request.destination || 'Destination N/A'}
                    </Text>
                    <View style={styles.destDot} />
                </View>
            </View>

            {/* ── 4 Info Chips ── */}
            <View style={styles.chipsRow}>
                <View style={{ flex: 1 }}>
                    <InfoChip icon="calendar"    label="Loading Date" value={loadingDate} color={COLORS.info} />
                </View>
                <View style={{ flex: 1 }}>
                    <InfoChip icon="package"     label="Quantity"
                        value={request.total_quantity ? `${request.total_quantity} ${request.quantity_unit || ''}`.trim() : null}
                        color="#0ab39c" />
                </View>
                <View style={{ flex: 1 }}>
                    <InfoChip icon="credit-card" label="Freight By"
                        value={request.freight_payable_by
                            ? request.freight_payable_by.charAt(0).toUpperCase() + request.freight_payable_by.slice(1)
                            : null}
                        color={COLORS.warning} />
                </View>
                <View style={{ flex: 1 }}>
                    <InfoChip icon="layers"      label="Commodity" value={commodityName} color={COLORS.cyan} />
                </View>
            </View>

            {/* ── Divider ── */}
            <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginHorizontal: 14 }} />

            {/* ── Stats + Actions ── */}
            <View style={styles.cardFooter}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, flexWrap: 'wrap' }}>
                    <StatPill value={transportersInvited} label="Invited"   color={COLORS.info} />
                    {hasProposals
                        ? <StatPill value={proposalsReceived} label="Proposals" color={COLORS.warning} />
                        : <Text style={[FONTS.fontXs, { color: COLORS.label, fontSize: 10 }]}>No proposals yet</Text>
                    }
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity onPress={onView} style={styles.btnSecondary}>
                        <Feather name="eye" size={13} color={COLORS.text} />
                        <Text style={[FONTS.fontXs, styles.btnSecondaryText]}>View</Text>
                    </TouchableOpacity>
                    {canCancel && (
                        <TouchableOpacity onPress={onCancel} style={styles.btnDanger}>
                            <Feather name="x-circle" size={13} color={COLORS.white} />
                            <Text style={[FONTS.fontXs, styles.btnDangerText]}>Cancel</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const AllTransportRequest = () => {
    const navigation = useNavigation();
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [requests, setRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [cancelLoading, setCancelLoading] = useState(false);

    // CustomAlert State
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

    const fetchRequests = () => {
        setIsLoading(true);
        axiosInstance.get('/transport/requests?page=1&limit=100')
            .then(res => {
                const reqList =
                    res.data?.data?.requests ||
                    res.data?.data?.data?.requests ||
                    res.data?.requests || [];
                setRequests(reqList);
                setIsLoading(false);
                setRefreshing(false);
            })
            .catch(() => { setIsLoading(false); setRefreshing(false); });
    };

    useFocusEffect(
        React.useCallback(() => { fetchRequests(); }, [])
    );

    const onRefresh = () => { setRefreshing(true); fetchRequests(); };

    const statCounts = useMemo(() =>
        requests.reduce((acc, r) => {
            acc[r.status] = (acc[r.status] || 0) + 1;
            return acc;
        }, {}),
        [requests]
    );

    const filteredData = useMemo(() => {
        let list = statusFilter === 'all'
            ? requests
            : requests.filter(r => r.status === statusFilter);
        if (searchText.trim()) {
            const q = searchText.toLowerCase();
            list = list.filter(r =>
                (r.request_number || '').toLowerCase().includes(q) ||
                (r.contract_number || '').toLowerCase().includes(q) ||
                (r.origin || '').toLowerCase().includes(q) ||
                (r.destination || '').toLowerCase().includes(q)
            );
        }
        return list;
    }, [requests, searchText, statusFilter]);

    const isFiltered = searchText || statusFilter !== 'all';

    const handleCancelRequest = (request) => {
        showAlert(
            'Cancel Request?',
            `Are you sure you want to cancel request ${request.request_number}? This cannot be undone.`,
            'confirm',
            () => {
                setCancelLoading(true);
                axiosInstance.patch(`/transport/requests/${request.id}/cancel`, { cancellation_reason: 'Cancelled by user' })
                    .then(() => {
                        setCancelLoading(false);
                        showAlert('Cancelled', 'Transport request has been cancelled.', 'success', fetchRequests);
                    })
                    .catch(() => {
                        setCancelLoading(false);
                        showAlert('Error', 'Failed to cancel request. Please try again.', 'error');
                    });
            }
        );
    };

    const STATUS_TABS = [
        { key: 'all',             label: 'All',       color: COLORS.info },
        { key: 'draft',           label: 'Draft',     color: COLORS.label },
        { key: 'pending',         label: 'Pending',   color: COLORS.info },
        { key: 'proposal_received', label: 'Proposals', color: COLORS.warning },
        { key: 'accepted',        label: 'Accepted',  color: '#0ab39c' },
        { key: 'completed',       label: 'Completed', color: COLORS.success },
        { key: 'cancelled',       label: 'Cancelled', color: COLORS.danger },
    ];

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon="back"
                title="All Transport Requests"
                rightActions={
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate('AddTransportRequest')}
                        style={styles.newRequestBtn}
                    >
                        <Feather name="plus" size={15} color={COLORS.white} />
                        <Text style={[FONTS.fontSm, styles.newRequestBtnText]}>New Request</Text>
                    </TouchableOpacity>
                }
            />

            {/* ── Sticky Filter Bar ── */}
            <View style={styles.filterBar}>
                {/* Search */}
                <View style={styles.searchBarWrap}>
                    <Feather name="search" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
                    <TextInput
                        style={[FONTS.fontSm, styles.searchInput]}
                        placeholder="Search request, contract, route..."
                        placeholderTextColor="#9ca3af"
                        value={searchText}
                        onChangeText={setSearchText}
                    />
                    {searchText.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchText('')}>
                            <Feather name="x" size={15} color="#9ca3af" />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Status Tabs */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingBottom: 4 }}>
                    {STATUS_TABS.map(tab => {
                        const count = tab.key === 'all' ? requests.length : (statCounts[tab.key] || 0);
                        const cfg = getStatusCfg(tab.key === 'all' ? '' : tab.key);
                        const isActive = statusFilter === tab.key;
                        const bgColor = tab.key === 'all' ? COLORS.blueAlertBg : cfg.bg;
                        return (
                            <TouchableOpacity
                                key={tab.key}
                                onPress={() => setStatusFilter(tab.key)}
                                style={[
                                    styles.statusTab,
                                    {
                                        backgroundColor: isActive ? tab.color : bgColor,
                                        borderColor: tab.color + '40',
                                    }
                                ]}
                            >
                                <Text style={[styles.statusTabText, { color: isActive ? COLORS.white : tab.color }]}>
                                    {tab.label}{count > 0 ? ` (${count})` : ''}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                {/* Result count + clear */}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={[FONTS.fontXs, { color: COLORS.label }]}>
                        {filteredData.length} {filteredData.length === 1 ? 'request' : 'requests'} found
                    </Text>
                    {isFiltered && (
                        <TouchableOpacity
                            onPress={() => { setSearchText(''); setStatusFilter('all'); }}
                            style={styles.clearBtn}
                        >
                            <Feather name="x" size={11} color={COLORS.label} />
                            <Text style={[FONTS.fontXs, styles.clearBtnText]}>Clear</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <ScrollView
                contentContainerStyle={{ padding: 15, paddingBottom: 40 }}
                keyboardShouldPersistTaps="handled"
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
            >
                {isLoading ? (
                    <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 30 }} />
                ) : filteredData.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Feather name="truck" size={48} color={COLORS.label} style={{ opacity: 0.4, marginBottom: 12 }} />
                        <Text style={[FONTS.h6, { color: COLORS.text, opacity: 0.6 }]}>
                            {isFiltered ? 'No requests match your filters' : 'No transport requests yet'}
                        </Text>
                        <Text style={[FONTS.fontSm, { color: COLORS.label, textAlign: 'center', marginTop: 6 }]}>
                            {isFiltered ? 'Try clearing some filters.' : 'Create your first transport request to get started.'}
                        </Text>
                        {!isFiltered && (
                            <TouchableOpacity
                                onPress={() => navigation.navigate('AddTransportRequest')}
                                style={styles.emptyCreateBtn}
                            >
                                <Feather name="plus" size={15} color={COLORS.white} />
                                <Text style={[FONTS.fontSm, { color: COLORS.white, fontWeight: '700' }]}>Create New Request</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                ) : (
                    filteredData.map((request, idx) => (
                        <RequestCard
                            key={request.id || request.request_number || idx}
                            request={request}
                            onView={() => navigation.navigate('TransportRequestDetails', { requestId: request.id })}
                            onCancel={() => handleCancelRequest(request)}
                        />
                    ))
                )}
            </ScrollView>

            <CustomAlert
                visible={alertVisible}
                title={alertTitle}
                message={alertMessage}
                type={alertType}
                confirmText={alertType === 'confirm' ? 'Yes, Cancel It' : 'OK'}
                cancelText="No, Keep It"
                onConfirm={() => { setAlertVisible(false); if (alertConfirmHandler) alertConfirmHandler(); }}
                onCancel={() => setAlertVisible(false)}
            />
        </SafeAreaView>
    );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    // Header Button
    newRequestBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 13,
        paddingVertical: 7,
        borderRadius: SIZES.radius_sm,
        backgroundColor: COLORS.primary,
    },
    newRequestBtnText: {
        color: COLORS.white,
        fontWeight: '700',
    },

    // Filter Bar
    filterBar: {
        backgroundColor: COLORS.white,
        paddingHorizontal: 15,
        paddingTop: 12,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColorLight,
        gap: 10,
    },
    searchBarWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: SIZES.radius_sm,
        paddingHorizontal: 12,
        height: 44,
    },
    searchInput: {
        flex: 1,
        color: COLORS.title,
        padding: 0,
    },
    statusTab: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
    },
    statusTabText: {
        ...FONTS.fontXs,
        fontWeight: '700',
    },
    clearBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: COLORS.grayBackground,
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    clearBtnText: {
        color: COLORS.label,
        fontWeight: '600',
    },

    // Request Card
    card: {
        borderLeftWidth: 4,
        paddingHorizontal: 0,
        paddingVertical: 0,
        marginBottom: 15,
        borderRadius: SIZES.radius,
        overflow: 'hidden',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingTop: 14,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    reqNumber: {
        fontSize: 15,
        color: COLORS.title,
        fontWeight: '700',
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        borderRadius: 20,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    statusText: {
        ...FONTS.fontXs,
        fontSize: 10,
        fontWeight: '700',
    },

    // Route Banner
    routeBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.grayBackground,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: SIZES.radius_sm,
        marginHorizontal: 14,
        marginTop: 10,
        marginBottom: 10,
        paddingHorizontal: 12,
        paddingVertical: 9,
        gap: 6,
    },
    originDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#0ab39c',
        flexShrink: 0,
    },
    destDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.danger,
        flexShrink: 0,
    },
    routeText: {
        color: COLORS.title,
        fontWeight: '600',
        flex: 1,
    },
    routeArrow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        flexShrink: 0,
    },
    routeLine: {
        width: 12,
        height: 1,
        backgroundColor: COLORS.borderColor,
    },

    // Info Chips
    chipsRow: {
        flexDirection: 'row',
        paddingHorizontal: 14,
        gap: 4,
        marginBottom: 10,
    },
    chipWrap: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 5,
        minWidth: 0,
    },
    chipIconBox: {
        width: 20,
        height: 20,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        marginTop: 1,
    },
    chipLabel: {
        ...FONTS.fontXs,
        fontSize: 9,
        color: COLORS.label,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    chipValue: {
        ...FONTS.fontXs,
        fontSize: 11,
        color: COLORS.title,
        fontWeight: '600',
        marginTop: 1,
    },

    // Card Footer
    cardFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 8,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    statPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    statPillValue: { ...FONTS.fontBold, fontSize: 12 },
    statPillLabel: { ...FONTS.fontXs, fontSize: 10 },

    // Buttons
    btnSecondary: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: COLORS.input,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: SIZES.radius_sm,
    },
    btnSecondaryText: {
        color: COLORS.text,
        fontWeight: '600',
    },
    btnDanger: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: COLORS.danger,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: SIZES.radius_sm,
    },
    btnDangerText: {
        color: COLORS.white,
        fontWeight: '700',
    },

    // Empty State
    emptyState: {
        alignItems: 'center',
        paddingVertical: 50,
        paddingHorizontal: 20,
    },
    emptyCreateBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        backgroundColor: COLORS.primary,
        borderRadius: SIZES.radius_sm,
        paddingHorizontal: 20,
        paddingVertical: 11,
        marginTop: 20,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
});

export default AllTransportRequest;
