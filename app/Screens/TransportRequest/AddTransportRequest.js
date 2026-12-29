import React, { useState, useEffect, useMemo } from 'react';
import {
    ScrollView, Text, View, TouchableOpacity, TextInput,
    ActivityIndicator, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import axiosInstance from '../../services/api/axiosInstance';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import HeaderActionPill from '../../components/HeaderActionPill';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import FeatherIcon from 'react-native-vector-icons/Feather';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmtQty = (commodities = []) => {
    const total = commodities.reduce((s, c) => s + (parseFloat(c.quantity) || 0), 0);
    const unit = commodities[0]?.quantity_unit || '';
    return total > 0 ? `${total.toLocaleString('en-IN')} ${unit}`.trim() : '—';
};

const fmtPrice = (commodities = []) => {
    if (!commodities.length) return '—';
    if (commodities.length === 1) {
        const p = commodities[0]?.price;
        const u = commodities[0]?.price_unit || '';
        return p ? `₹${parseFloat(p).toLocaleString('en-IN')}${u ? `/${u}` : ''}` : '—';
    }
    const avg = commodities.reduce((s, c) => s + (parseFloat(c.price) || 0), 0) / commodities.length;
    return `₹${avg.toLocaleString('en-IN', { maximumFractionDigits: 0 })} avg`;
};

const STATUS_CFG = {
    active:    { color: '#0ab39c', bg: '#E0F5F1', label: 'Active' },
    pending:   { color: COLORS.warning, bg: COLORS.orangeBg, label: 'Pending' },
    completed: { color: COLORS.info, bg: COLORS.blueAlertBg, label: 'Completed' },
    cancelled: { color: COLORS.danger, bg: COLORS.dangerLight, label: 'Cancelled' },
};

const getStatus = (s) =>
    STATUS_CFG[(s || '').toLowerCase()] || { color: COLORS.label, bg: COLORS.grayBackground, label: s || 'N/A' };

// ─── Sub-components ───────────────────────────────────────────────────────────

const InfoChip = ({ icon, label, value, color }) => (
    <View style={styles.chipWrap}>
        <View style={[styles.chipIconBox, { backgroundColor: color + '18' }]}>
            <FeatherIcon name={icon} size={10} color={color} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.chipLabel}>{label}</Text>
            <Text style={styles.chipValue} numberOfLines={1}>{value || '—'}</Text>
        </View>
    </View>
);

const ContractCard = ({ contract, loggedInCompanyId, onViewDetails, onCreateRequest }) => {
    const commodities = contract.commodityDetails || contract.commodity_details || [];
    const invoices    = contract.invoices || contract.invoice_details || [];
    const loadings    = contract.loadings || contract.loading_details || [];
    const sc          = getStatus(contract.status);

    const isOwner       = contract.company_id === loggedInCompanyId;
    const contractNo    = contract.contract_no || contract.contract_number || '—';
    const seller        = contract.seller_name || contract.seller?.party_name || '—';
    const buyer         = contract.buyer_name  || contract.buyer?.party_name  || '—';
    const commodityNames = commodities.map(c => c.commodity_name || 'N/A').join(', ') || '—';
    const contractDate  = contract.contract_date
        ? new Date(contract.contract_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
        : null;

    return (
        <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, styles.card, { borderLeftColor: sc.color }]}>

            {/* ── Header ── */}
            <View style={styles.cardHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, minWidth: 0 }}>
                    <View style={[styles.cardIconBox, { backgroundColor: sc.color + '18' }]}>
                        <FeatherIcon name="file-text" size={16} color={sc.color} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={[FONTS.h6, styles.contractNo]}>{contractNo}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3, flexWrap: 'wrap' }}>
                            <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                                <Text style={[styles.statusBadgeText, { color: sc.color }]}>{sc.label}</Text>
                            </View>
                            {isOwner && (
                                <View style={styles.ownerBadge}>
                                    <FeatherIcon name="check-circle" size={9} color="#0ab39c" />
                                    <Text style={styles.ownerBadgeText}>Your Contract</Text>
                                </View>
                            )}
                        </View>
                    </View>
                </View>
            </View>

            {/* ── Seller ↔ Buyer Banner ── */}
            <View style={styles.sellerBuyerBanner}>
                <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.bannerSubLabel}>SELLER</Text>
                    <Text style={[FONTS.fontSm, styles.bannerName]} numberOfLines={1}>{seller}</Text>
                </View>
                <View style={styles.transferRow}>
                    <View style={styles.transferLine} />
                    <FeatherIcon name="repeat" size={14} color={COLORS.label} />
                    <View style={styles.transferLine} />
                </View>
                <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-end' }}>
                    <Text style={styles.bannerSubLabel}>BUYER</Text>
                    <Text style={[FONTS.fontSm, styles.bannerName]} numberOfLines={1}>{buyer}</Text>
                </View>
            </View>

            {/* ── 4 Info Chips ── */}
            <View style={styles.chipsRow}>
                <View style={{ flex: 1 }}>
                    <InfoChip icon="layers"      label="Commodity" value={commodityNames}       color={COLORS.warning} />
                </View>
                <View style={{ flex: 1 }}>
                    <InfoChip icon="package"     label="Quantity"  value={fmtQty(commodities)}  color="#0ab39c" />
                </View>
                <View style={{ flex: 1 }}>
                    <InfoChip icon="dollar-sign" label="Price"     value={fmtPrice(commodities)} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                    <InfoChip icon="globe"       label="Incoterm"  value={contract.incoterm || '—'} color={COLORS.cyan} />
                </View>
            </View>

            {/* ── Footer: pills + date ── */}
            <View style={styles.cardFooterRow}>
                <View style={[styles.footerPill, {
                    backgroundColor: invoices.length ? COLORS.blueAlertBg : COLORS.grayBackground,
                }]}>
                    <FeatherIcon name="file" size={10} color={invoices.length ? COLORS.info : COLORS.label} />
                    <Text style={[styles.footerPillText, { color: invoices.length ? COLORS.info : COLORS.label }]}>
                        {invoices.length} Invoice{invoices.length !== 1 ? 's' : ''}
                    </Text>
                </View>
                <View style={[styles.footerPill, {
                    backgroundColor: loadings.length ? '#E0F5F1' : COLORS.grayBackground,
                }]}>
                    <FeatherIcon name="truck" size={10} color={loadings.length ? '#0ab39c' : COLORS.label} />
                    <Text style={[styles.footerPillText, { color: loadings.length ? '#0ab39c' : COLORS.label }]}>
                        {loadings.length} Loading{loadings.length !== 1 ? 's' : ''}
                    </Text>
                </View>
                {commodities.length > 1 && (
                    <View style={[styles.footerPill, { backgroundColor: COLORS.orangeBg }]}>
                        <Text style={[styles.footerPillText, { color: COLORS.warning }]}>
                            {commodities.length} Commodities
                        </Text>
                    </View>
                )}
                {contractDate && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
                        <FeatherIcon name="calendar" size={10} color={COLORS.label} />
                        <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 10 }}>{contractDate}</Text>
                    </View>
                )}
            </View>

            {/* ── Action Buttons ── */}
            <View style={styles.actionsRow}>
                <TouchableOpacity
                    onPress={() => onViewDetails(contract)}
                    style={[styles.btnSecondary]}
                >
                    <FeatherIcon name="eye" size={14} color={COLORS.text} />
                    <Text style={[FONTS.fontSm, styles.btnSecondaryText]}>View</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => onCreateRequest(contract)}
                    style={[styles.btnPrimary]}
                >
                    <FeatherIcon name="truck" size={14} color={COLORS.white} />
                    <Text style={[FONTS.fontSm, styles.btnPrimaryText]}>Create Request</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const AddTransportRequest = (props) => {
    const [searchQuery, setSearchQuery]   = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [contractsList, setContractsList] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const authUser = useSelector(state => state.auth?.user) || {};
    const loggedInCompanyId = authUser.company_id;

    const fetchContracts = () => {
        setIsLoading(true);
        axiosInstance.get('/contract/details/all')
            .then(res => {
                const list = res.data?.data || res.data || [];
                setContractsList(Array.isArray(list) ? list : []);
                setIsLoading(false);
            })
            .catch(() => setIsLoading(false));
    };

    useEffect(() => { fetchContracts(); }, []);

    const statusCounts = useMemo(() =>
        contractsList.reduce((acc, c) => {
            const s = (c.status || 'unknown').toLowerCase();
            acc[s] = (acc[s] || 0) + 1;
            return acc;
        }, {}),
        [contractsList]
    );

    const filteredContracts = useMemo(() => {
        let list = statusFilter === 'all'
            ? contractsList
            : contractsList.filter(c => (c.status || '').toLowerCase() === statusFilter);

        if (!searchQuery.trim()) return list;
        const term = searchQuery.toLowerCase();
        return list.filter(c => {
            const no     = (c.contract_no || c.contract_number || '').toLowerCase();
            const seller = (c.seller_name || c.seller?.party_name || '').toLowerCase();
            const buyer  = (c.buyer_name  || c.buyer?.party_name  || '').toLowerCase();
            const coms   = (c.commodityDetails || c.commodity_details || [])
                .map(x => (x.commodity_name || '').toLowerCase()).join(' ');
            return no.includes(term) || seller.includes(term) || buyer.includes(term) || coms.includes(term);
        });
    }, [contractsList, searchQuery, statusFilter]);

    const handleViewContract = (contract) =>
        props.navigation.navigate('ContractDetails', { contractId: contract.id });

    const handleCreateRequestClick = (contract) =>
        props.navigation.navigate('CreateTransportRequest', {
            selectedContract: {
                id: contract.id,
                contractNumber: contract.contract_no || contract.contract_number,
                seller: contract.seller_name || contract.seller?.party_name,
                buyer:  contract.buyer_name  || contract.buyer?.party_name,
                commodity: (contract.commodityDetails || contract.commodity_details || [])
                    .map(c => c.commodity_name).join(', '),
                status: contract.status || 'active',
                original: contract,
            }
        });

    const STATUS_TABS = [
        { key: 'all',       label: 'All',       color: COLORS.info,    bg: COLORS.blueAlertBg },
        { key: 'active',    label: 'Active',    color: '#0ab39c',       bg: '#E0F5F1' },
        { key: 'pending',   label: 'Pending',   color: COLORS.warning,  bg: COLORS.orangeBg },
        { key: 'completed', label: 'Completed', color: COLORS.secondary, bg: COLORS.pinkLight },
        { key: 'cancelled', label: 'Cancelled', color: COLORS.danger,   bg: COLORS.dangerLight },
    ];

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon="back"
                title="Select Contract"
                rightActions={
                    <HeaderActionPill
                        label="All Requests"
                        icon="navigation"
                        navigateTo="AllTransportRequest"
                    />
                }
            />

            {/* ── Sticky Filter Bar ── */}
            <View style={styles.filterBar}>
                {/* Search */}
                <View style={styles.searchBarWrap}>
                    <FeatherIcon name="search" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
                    <TextInput
                        style={[FONTS.fontSm, styles.searchInput]}
                        placeholder="Search contract no., seller, buyer, commodity..."
                        placeholderTextColor="#9ca3af"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <FeatherIcon name="x" size={15} color="#9ca3af" />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Status Tabs */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingBottom: 4 }}>
                    {STATUS_TABS.map(tab => {
                        const count = tab.key === 'all' ? contractsList.length : (statusCounts[tab.key] || 0);
                        const isActive = statusFilter === tab.key;
                        return (
                            <TouchableOpacity
                                key={tab.key}
                                onPress={() => setStatusFilter(tab.key)}
                                style={[
                                    styles.statusTab,
                                    { backgroundColor: isActive ? tab.color : tab.bg, borderColor: tab.color + '40' },
                                ]}
                            >
                                <Text style={[styles.statusTabText, { color: isActive ? COLORS.white : tab.color }]}>
                                    {tab.label}{count > 0 ? ` (${count})` : ''}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            <ScrollView contentContainerStyle={{ padding: 15, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">

                {/* Result count */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <Text style={[FONTS.h6, { color: COLORS.title }]}>
                        Contracts ({filteredContracts.length})
                    </Text>
                </View>

                {isLoading ? (
                    <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 30 }} />
                ) : filteredContracts.length === 0 ? (
                    <View style={styles.emptyState}>
                        <FeatherIcon name="file-text" size={48} color={COLORS.label} style={{ opacity: 0.4, marginBottom: 12 }} />
                        <Text style={[FONTS.h6, { color: COLORS.text, opacity: 0.6 }]}>
                            {searchQuery ? 'No contracts match your search' : 'No contracts available'}
                        </Text>
                        <Text style={[FONTS.fontSm, { color: COLORS.label, textAlign: 'center', marginTop: 6 }]}>
                            {searchQuery ? 'Try clearing the search to see all contracts.' : 'Contracts will appear here once created.'}
                        </Text>
                    </View>
                ) : (
                    filteredContracts.map((contract, i) => (
                        <ContractCard
                            key={contract.id || contract.contract_no || i}
                            contract={contract}
                            loggedInCompanyId={loggedInCompanyId}
                            onViewDetails={handleViewContract}
                            onCreateRequest={handleCreateRequestClick}
                        />
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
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

    // Contract Card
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
        paddingHorizontal: 14,
        paddingTop: 14,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    cardIconBox: {
        width: 34,
        height: 34,
        borderRadius: SIZES.radius_sm,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
        flexShrink: 0,
    },
    contractNo: {
        color: COLORS.title,
        fontSize: 15,
        fontWeight: '700',
    },
    statusBadge: {
        borderRadius: 20,
        paddingHorizontal: 8,
        paddingVertical: 2,
    },
    statusBadgeText: {
        ...FONTS.fontXs,
        fontWeight: '700',
        fontSize: 10,
    },
    ownerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: '#E0F5F1',
        borderRadius: 20,
        paddingHorizontal: 7,
        paddingVertical: 2,
    },
    ownerBadgeText: {
        ...FONTS.fontXs,
        fontSize: 10,
        fontWeight: '700',
        color: '#0ab39c',
    },

    // Seller/Buyer Banner
    sellerBuyerBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.grayBackground,
        marginHorizontal: 14,
        marginVertical: 10,
        borderRadius: SIZES.radius_sm,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        gap: 8,
    },
    bannerSubLabel: {
        ...FONTS.fontXs,
        fontSize: 9,
        color: COLORS.label,
        fontWeight: '700',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    bannerName: {
        color: COLORS.title,
        fontWeight: '600',
    },
    transferRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        flexShrink: 0,
    },
    transferLine: {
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

    // Footer pills
    cardFooterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 6,
        paddingHorizontal: 14,
        paddingBottom: 10,
    },
    footerPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    footerPillText: {
        ...FONTS.fontXs,
        fontSize: 10,
        fontWeight: '600',
    },

    // Action Buttons
    actionsRow: {
        flexDirection: 'row',
        gap: 10,
        paddingHorizontal: 14,
        paddingBottom: 14,
        paddingTop: 4,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderColor,
    },
    btnSecondary: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: COLORS.input,
        paddingVertical: 10,
        borderRadius: SIZES.radius_sm,
    },
    btnSecondaryText: {
        color: COLORS.text,
        fontWeight: '600',
    },
    btnPrimary: {
        flex: 2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: COLORS.primary,
        paddingVertical: 10,
        borderRadius: SIZES.radius_sm,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 4,
    },
    btnPrimaryText: {
        color: COLORS.white,
        fontWeight: '700',
    },

    // Empty State
    emptyState: {
        alignItems: 'center',
        paddingVertical: 50,
        paddingHorizontal: 20,
    },
});

export default AddTransportRequest;
