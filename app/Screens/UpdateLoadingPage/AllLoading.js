import React, { useState, useEffect, useMemo } from 'react';
import {
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    TextInput,
    StyleSheet,
    Modal,
    FlatList,
    Linking,
    Alert,
    Dimensions
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from "react-native-vector-icons/Feather";
import { fetchContractLoadingsRequest } from '../../store/slices/LoadingAndUnloading/loadingSlice';
import { SafeAreaView } from 'react-native-safe-area-context';
import axiosInstance from '../../services/api/axiosInstance';

const { width, height } = Dimensions.get('window');

// --- Helper Functions ---
const fmtDate = d => {
    if (!d) return '—';
    try {
        return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
        return d;
    }
};

const fmtDateTime = d => {
    if (!d) return '—';
    try {
        return new Date(d).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch {
        return d;
    }
};

/* ─── StatCard Component ─── */
const StatCard = ({ icon, label, value, color, bg }) => (
    <View style={[styles.statCard]}>
        <View style={[styles.statIconBg, { backgroundColor: bg }]}>
            <Feather name={icon} size={20} color={color} />
        </View>
        <View style={{ flex: 1 }}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={styles.statValue}>{value}</Text>
        </View>
    </View>
);

/* ─── InfoRow Component ─── */
const InfoRow = ({ label, value, icon, iconColor }) => (
    <View style={styles.infoRow}>
        <Text style={styles.infoRowLabel}>
            {icon && <Feather name={icon} size={11} color={iconColor || '#9ca3af'} style={{ marginRight: 4 }} />}
            {label}
        </Text>
        <Text style={styles.infoRowValue}>{value || '—'}</Text>
    </View>
);

/* ─── Section Header ─── */
const DetailSection = ({ title, icon, color = COLORS.primary, children }) => (
    <View style={{ marginBottom: 20 }}>
        <View style={[styles.detailSectionHeader, { borderBottomColor: '#f3f4f8' }]}>
            <View style={[styles.detailSectionIconBg, { backgroundColor: `${color}15` }]}>
                <Feather name={icon} size={14} color={color} />
            </View>
            <Text style={styles.detailSectionTitle}>{title}</Text>
        </View>
        {children}
    </View>
);

const AllLoading = ({ navigation }) => {
    const dispatch = useDispatch();

    // Redux state
    const { contractLoadings = [], isFetchingLoadings } = useSelector((state) => state.loadingAndUnloading);

    // --- Search & Refresh ---
    const [refreshing, setRefreshing] = useState(false);
    const [loadingSearchQuery, setLoadingSearchQuery] = useState('');
    const [expandedGroups, setExpandedGroups] = useState(new Set());

    // --- Detail Modal ---
    const [detailsModalVisible, setDetailsModalVisible] = useState(false);
    const [selectedLoading, setSelectedLoading] = useState(null);
    const [docLoading, setDocLoading] = useState({});

    // Fetch loadings on mount
    useEffect(() => {
        dispatch(fetchContractLoadingsRequest());
    }, [dispatch]);

    // --- Refresh Handler ---
    const handleRefresh = () => {
        setRefreshing(true);
        dispatch(fetchContractLoadingsRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Expand/Collapse Group Toggle
    const toggleGroup = contractNo => {
        const next = new Set(expandedGroups);
        if (next.has(contractNo)) {
            next.delete(contractNo);
        } else {
            next.add(contractNo);
        }
        setExpandedGroups(next);
    };

    // --- Stats Summary Calculation ---
    const stats = useMemo(() => {
        if (!contractLoadings || contractLoadings.length === 0) {
            return { total: 0, today: 0, trucks: 0, qty: 0 };
        }
        const todayStr = new Date().toDateString();
        const uniqueTrucks = new Set();
        let totalQty = 0;
        let todayCount = 0;

        contractLoadings.forEach(rec => {
            if (rec.truck_no) uniqueTrucks.add(rec.truck_no);
            if (rec.date_of_loading && new Date(rec.date_of_loading).toDateString() === todayStr) {
                todayCount++;
            }
            if (Array.isArray(rec.loadingCommodityDetails)) {
                rec.loadingCommodityDetails.forEach(c => {
                    totalQty += parseFloat(c.loaded_quantity || 0);
                });
            } else if (rec.loaded_quantity) {
                totalQty += parseFloat(rec.loaded_quantity || 0);
            }
        });

        return {
            total: contractLoadings.length,
            today: todayCount,
            trucks: uniqueTrucks.size,
            qty: parseFloat(totalQty.toFixed(2))
        };
    }, [contractLoadings]);

    // --- Filtering ---
    const filteredLoadings = useMemo(() => {
        const q = loadingSearchQuery.toLowerCase().trim();
        if (!q) return contractLoadings;

        return contractLoadings.filter(rec =>
            (rec.contract_number || rec.contract_no || '').toLowerCase().includes(q) ||
            (rec.truck_no || '').toLowerCase().includes(q) ||
            (rec.driver_name || '').toLowerCase().includes(q) ||
            (rec.invoice_number || '').toLowerCase().includes(q)
        );
    }, [contractLoadings, loadingSearchQuery]);

    // --- Grouping by Contract Number ---
    const groupedLoadings = useMemo(() => {
        const map = new Map();
        filteredLoadings.forEach(rec => {
            const key = rec.contract_number || rec.contract_no || '(No Contract)';
            if (!map.has(key)) map.set(key, []);
            map.get(key).push(rec);
        });
        
        // Sort groups: multi-trip contracts first
        return Array.from(map.entries()).sort(
            (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])
        );
    }, [filteredLoadings]);

    // View Details Modal Triggers
    const handleRowClick = rec => {
        setSelectedLoading(rec);
        setDetailsModalVisible(true);
    };

    const handleDetailsClose = () => {
        setDetailsModalVisible(false);
        setSelectedLoading(null);
    };

    // --- Presigned Download URL fetch for remote files ---
    const handleDocumentView = async (path) => {
        if (!path) return;
        const key = `view:${path}`;
        try {
            setDocLoading(prev => ({ ...prev, [key]: true }));
            let finalUrl = path;

            // Generate presigned download URL if it's an S3 object key rather than an HTTP URL
            if (!/^https?:\/\//i.test(path)) {
                console.log(`[Document View] Requesting GET URL for key: ${path}`);
                const response = await axiosInstance.get(`/upload/download-url?key=${encodeURIComponent(path)}&sensitive=true`);
                finalUrl = response.data?.downloadUrl || response.data?.download_url || response.data?.url || path;
            }

            console.log("[Document View] Opening document URL:", finalUrl);
            await Linking.openURL(finalUrl);
        } catch (err) {
            console.error("Failed to open document URL:", err);
            Alert.alert("Open Document Error", "Unable to load document viewer.");
        } finally {
            setDocLoading(prev => ({ ...prev, [key]: false }));
        }
    };

    const DOCS_CONFIG = [
        { label: 'Invoice',             key: 'invoice',             icon: 'file-text' },
        { label: 'Bilti',               key: 'bilti',               icon: 'file-text' },
        { label: 'Weight Scale Ticket', key: 'weight_scale_ticket', icon: 'tag' },
        { label: 'Quality Report',      key: 'quality_report',      icon: 'clipboard' },
        { label: 'Mandi NOC',           key: 'mandi_noc',           icon: 'award' },
        { label: 'E-way Bill',          key: 'e_way_bill',          icon: 'hash' },
        { label: 'Insurance',           key: 'insurance',           icon: 'shield' },
        { label: 'Other Documents',     key: 'other_documents',     icon: 'file' },
    ];

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'All Loadings'} />

            {/* Stats Overview Grid - 2x2 grid */}
            {!isFetchingLoadings && stats.total > 0 && (
                <View style={styles.statsContainer}>
                    <View style={styles.statsRow}>
                        <StatCard icon="truck" label="Total Loadings" value={stats.total} color={COLORS.primary} bg="#EEF2FF" />
                        <StatCard icon="calendar" label="Today's Trips" value={stats.today} color="#0AB39C" bg="#E6F9F6" />
                    </View>
                    <View style={styles.statsRow}>
                        <StatCard icon="navigation" label="Unique Trucks" value={stats.trucks} color="#F1B44C" bg="#FDF6E3" />
                        <StatCard icon="box" label="Total Qty (MT)" value={stats.qty} color="#6F42C1" bg="#F0EBFF" />
                    </View>
                </View>
            )}

            {/* Search Input Box */}
            <View style={{ paddingHorizontal: 15, marginVertical: 10 }}>
                <View style={styles.searchBox}>
                    <Feather name="search" size={18} color={'#9ca3af'} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search contract, truck, driver, etc."
                        placeholderTextColor={'#9ca3af'}
                        value={loadingSearchQuery}
                        onChangeText={setLoadingSearchQuery}
                    />
                    {loadingSearchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setLoadingSearchQuery('')}>
                            <Feather name="x" size={18} color={'#9ca3af'} />
                        </TouchableOpacity>
                    )}
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, paddingHorizontal: 4 }}>
                    <Text style={{ ...FONTS.fontXs, color: '#9ca3af', fontWeight: '600' }}>
                        {groupedLoadings.length} Contract{groupedLoadings.length !== 1 ? 's' : ''} • {filteredLoadings.length} Trip{filteredLoadings.length !== 1 ? 's' : ''}
                    </Text>
                </View>
            </View>

            {/* Scrollable list */}
            <ScrollView
                contentContainerStyle={{ paddingBottom: 110, paddingHorizontal: 15, paddingTop: 5 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
                }
            >
                {isFetchingLoadings ? (
                    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 45 }}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={{ ...FONTS.font, color: COLORS.label, marginTop: 10 }}>Loading records...</Text>
                    </View>
                ) : filteredLoadings.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconBg}>
                            <Feather name="truck" size={32} color={COLORS.primary} />
                        </View>
                        <Text style={{ ...FONTS.h6, color: COLORS.title, fontWeight: '700' }}>
                            {loadingSearchQuery ? 'No matching records' : 'No loading records yet'}
                        </Text>
                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.6, marginTop: 5, textAlign: 'center' }}>
                            {loadingSearchQuery ? 'Try adjusting your search query' : 'Log your first loading record to get started.'}
                        </Text>
                    </View>
                ) : (
                    /* Contract Group List Rendering */
                    <View style={{ gap: 14 }}>
                        {groupedLoadings.map(([contractNo, recs]) => {
                            const isMultiTrip = recs.length > 1;
                            const isExpanded = expandedGroups.has(contractNo) || !isMultiTrip;

                            // Calculate total group loaded quantity
                            const groupQty = recs.reduce((sum, rec) => {
                                if (Array.isArray(rec.loadingCommodityDetails)) {
                                    return sum + rec.loadingCommodityDetails.reduce((s, c) => s + parseFloat(c.loaded_quantity || 0), 0);
                                }
                                return sum + parseFloat(rec.loaded_quantity || 0);
                            }, 0);

                            const uniqueTrucks = [...new Set(recs.map(r => r.truck_no).filter(Boolean))];

                            return (
                                <View key={contractNo} style={[styles.groupContainer, { borderLeftColor: isMultiTrip ? '#0ab39c' : COLORS.primary }]}>
                                    
                                    {/* Collapsible Panel Header */}
                                    <TouchableOpacity
                                        activeOpacity={isMultiTrip ? 0.7 : 1}
                                        onPress={() => isMultiTrip && toggleGroup(contractNo)}
                                        style={styles.groupHeader}
                                    >
                                        <View style={[styles.groupHeaderIconBg, { backgroundColor: isMultiTrip ? '#E6F9F6' : '#EEF0FB' }]}>
                                            <Feather name="file-text" size={18} color={isMultiTrip ? '#0ab39c' : COLORS.primary} />
                                        </View>
                                        <View style={{ flex: 1, marginRight: 8 }}>
                                            <Text style={styles.groupContractTitle}>{contractNo}</Text>
                                            <Text style={styles.groupContractSub}>
                                                {recs.length} Trip{recs.length !== 1 ? 's' : ''}
                                                {uniqueTrucks.length > 0 && ` • ${uniqueTrucks.length} Truck${uniqueTrucks.length !== 1 ? 's' : ''}`}
                                            </Text>
                                        </View>

                                        {/* Status badges inside header */}
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                            {isMultiTrip && (
                                                <View style={[styles.pillBadge, { backgroundColor: '#E6F9F6', borderColor: '#0ab39c30' }]}>
                                                    <Text style={[styles.pillBadgeText, { color: '#0ab39c' }]}>{recs.length} Trips</Text>
                                                </View>
                                            )}
                                            {groupQty > 0 && (
                                                <View style={[styles.pillBadge, { backgroundColor: '#FFFDF0', borderColor: '#F1B44C30' }]}>
                                                    <Text style={[styles.pillBadgeText, { color: '#F1B44C' }]}>{groupQty.toFixed(1)} MT</Text>
                                                </View>
                                            )}

                                            {/* Expand/Collapse Chevron or View directly */}
                                            {isMultiTrip ? (
                                                <Feather
                                                    name={isExpanded ? "chevron-up" : "chevron-down"}
                                                    size={16}
                                                    color="#6b7280"
                                                    style={{ marginLeft: 4 }}
                                                />
                                            ) : (
                                                <TouchableOpacity
                                                    onPress={() => handleRowClick(recs[0])}
                                                    style={styles.inlineViewBtn}
                                                >
                                                    <Feather name="eye" size={11} color={COLORS.white} />
                                                    <Text style={styles.inlineViewBtnText}>View</Text>
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    </TouchableOpacity>

                                    {/* Expanded trips list */}
                                    {isExpanded && isMultiTrip && (
                                        <View style={styles.tripsListContainer}>
                                            {recs.map((rec, idx) => {
                                                const tripQty = Array.isArray(rec.loadingCommodityDetails)
                                                    ? rec.loadingCommodityDetails.reduce((s, c) => s + parseFloat(c.loaded_quantity || 0), 0)
                                                    : parseFloat(rec.loaded_quantity || 0);

                                                return (
                                                    <TouchableOpacity
                                                        key={rec.id || idx}
                                                        onPress={() => handleRowClick(rec)}
                                                        style={styles.tripRowItem}
                                                    >
                                                        <View style={styles.tripBadge}>
                                                            <Text style={styles.tripBadgeText}>#{idx + 1}</Text>
                                                        </View>
                                                        
                                                        <View style={{ flex: 1 }}>
                                                            <Text style={styles.tripTruckTitle}>{rec.truck_no || '—'}</Text>
                                                            <Text style={styles.tripTruckSub}>{fmtDate(rec.date_of_loading)}</Text>
                                                        </View>

                                                        <View style={{ alignItems: 'flex-end', marginRight: 10 }}>
                                                            <Text style={styles.tripInvoiceLabel}>Invoice</Text>
                                                            <Text style={styles.tripInvoiceValue}>{rec.invoice_number || '—'}</Text>
                                                        </View>

                                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                                            {tripQty > 0 && (
                                                                <View style={styles.tripQtyBadge}>
                                                                    <Text style={styles.tripQtyBadgeText}>{tripQty.toFixed(1)} MT</Text>
                                                                </View>
                                                            )}
                                                            <TouchableOpacity
                                                                onPress={() => handleRowClick(rec)}
                                                                style={styles.tripMiniViewBtn}
                                                            >
                                                                <Feather name="eye" size={10} color={COLORS.primary} />
                                                            </TouchableOpacity>
                                                        </View>
                                                    </TouchableOpacity>
                                                );
                                            })}
                                        </View>
                                    )}
                                </View>
                            );
                        })}
                    </View>
                )}
            </ScrollView>

            {/* Fullscreen Loading Details Slide-up Modal */}
            <Modal
                visible={detailsModalVisible}
                animationType="slide"
                transparent={false}
                onRequestClose={handleDetailsClose}
            >
                <SafeAreaView style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
                    {/* Header */}
                    <View style={styles.modalHeaderContainer}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                            <View style={styles.modalHeaderIconBg}>
                                <Feather name="truck" size={16} color={COLORS.white} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.modalHeaderTitle} numberOfLines={1}>
                                    {selectedLoading?.truck_no || 'Loading Details'}
                                </Text>
                                <Text style={styles.modalHeaderSubtitle}>
                                    {selectedLoading?.contract_number ? `Contract: ${selectedLoading.contract_number}` : 'Loading Record'}
                                </Text>
                            </View>
                        </View>
                        <TouchableOpacity onPress={handleDetailsClose} style={styles.modalCloseBtn}>
                            <Feather name="x" size={20} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>

                    {selectedLoading ? (
                        <ScrollView contentContainerStyle={{ padding: 15, paddingBottom: 50 }}>
                            
                            {/* Summary Box */}
                            <View style={styles.modalSummaryCard}>
                                <InfoRow label="Contract No." value={selectedLoading.contract_number} icon="file" iconColor={COLORS.primary} />
                                <InfoRow label="Invoice No." value={selectedLoading.invoice_number} icon="hash" iconColor={COLORS.secondary} />
                                <InfoRow label="Loading Date" value={fmtDate(selectedLoading.date_of_loading)} icon="calendar" iconColor="#0AB39C" />
                            </View>

                            {/* Vehicle & Driver Card */}
                            <View style={styles.modalCardSegment}>
                                <DetailSection title="Vehicle & Driver" icon="user" color="#556ee6">
                                    <View style={styles.driverSectionGrid}>
                                        <View style={styles.driverSectionBadgeBox}>
                                            <Feather name="truck" size={18} color="#556ee6" style={{ marginBottom: 4 }} />
                                            <Text style={styles.driverBadgeLabel}>Truck No.</Text>
                                            <Text style={styles.driverBadgeValue}>{selectedLoading.truck_no || '—'}</Text>
                                        </View>
                                        <View style={{ flex: 1, gap: 10 }}>
                                            <InfoRow label="Driver Name" value={selectedLoading.driver_name} icon="user" />
                                            <InfoRow label="Mobile Number" value={selectedLoading.driver_mobile_no} icon="phone" />
                                        </View>
                                    </View>
                                </DetailSection>
                            </View>

                            {/* Commodity Details Segment */}
                            {Array.isArray(selectedLoading.loadingCommodityDetails) && selectedLoading.loadingCommodityDetails.length > 0 && (
                                <View style={styles.modalCardSegment}>
                                    <DetailSection title="Commodity Details" icon="box" color="#0ab39c">
                                        <View style={styles.tableHeaderRow}>
                                            <Text style={[styles.tableCol, { flex: 0.5, fontWeight: '700' }]}>#</Text>
                                            <Text style={[styles.tableCol, { flex: 2, fontWeight: '700' }]}>Category</Text>
                                            <Text style={[styles.tableCol, { flex: 1.5, fontWeight: '700', textAlign: 'right' }]}>Loaded Qty</Text>
                                        </View>
                                        
                                        {selectedLoading.loadingCommodityDetails.map((c, idx) => (
                                            <View key={idx} style={styles.tableBodyRow}>
                                                <Text style={[styles.tableCol, { flex: 0.5, color: '#9ca3af' }]}>{idx + 1}</Text>
                                                <View style={{ flex: 2 }}>
                                                    <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.title }}>
                                                        {c.category?.category_name || '—'}
                                                    </Text>
                                                    <Text style={{ fontSize: 10, color: COLORS.text, opacity: 0.8 }}>
                                                        {c.subcategory?.subcategory_name || '—'} • {c.variety?.variety_name || '—'}
                                                    </Text>
                                                </View>
                                                <Text style={[styles.tableCol, { flex: 1.5, textAlign: 'right', fontWeight: '700', color: COLORS.primary }]}>
                                                    {c.loaded_quantity || '—'} {c.loaded_quantity_unit || ''}
                                                </Text>
                                            </View>
                                        ))}

                                        {/* Total Summary Row */}
                                        <View style={styles.tableTotalRow}>
                                            <Text style={{ flex: 2.5, fontSize: 12, fontWeight: '700', color: '#6b7280', textAlign: 'right' }}>Total Quantity:</Text>
                                            <Text style={{ flex: 1.5, fontSize: 13, fontWeight: '800', color: COLORS.primary, textAlign: 'right' }}>
                                                {selectedLoading.loadingCommodityDetails.reduce((s, c) => s + parseFloat(c.loaded_quantity || 0), 0).toFixed(2)}
                                            </Text>
                                        </View>
                                    </DetailSection>
                                </View>
                            )}

                            {/* Documents Segment */}
                            <View style={styles.modalCardSegment}>
                                <DetailSection title="Documents" icon="folder" color="#f1b44c">
                                    <View style={styles.docRegistryGrid}>
                                        {DOCS_CONFIG.map((doc, idx) => {
                                            const hasFile = !!selectedLoading[doc.key];
                                            const viewKey = `view:${selectedLoading[doc.key]}`;
                                            const isViewing = !!docLoading[viewKey];

                                            return (
                                                <View key={idx} style={[styles.docRegistryItem, { borderColor: hasFile ? '#0ab39c30' : COLORS.borderColor, backgroundColor: hasFile ? '#f0fdf9' : COLORS.white }]}>
                                                    <View style={[styles.docRegistryIconBg, { backgroundColor: hasFile ? '#0ab39c18' : '#F3F4F6' }]}>
                                                        <Feather name={doc.icon} size={15} color={hasFile ? '#0ab39c' : '#9ca3af'} />
                                                    </View>
                                                    <View style={{ flex: 1, marginRight: 4 }}>
                                                        <Text style={styles.docRegistryLabel} numberOfLines={1}>{doc.label}</Text>
                                                        {hasFile ? (
                                                            <TouchableOpacity
                                                                onPress={() => handleDocumentView(selectedLoading[doc.key])}
                                                                disabled={isViewing}
                                                                style={{ paddingVertical: 2 }}
                                                            >
                                                                {isViewing ? (
                                                                    <ActivityIndicator size="small" color="#0ab39c" />
                                                                ) : (
                                                                    <Text style={styles.docRegistryActionText}>View Document</Text>
                                                                )}
                                                            </TouchableOpacity>
                                                        ) : (
                                                            <Text style={styles.docRegistryPendingText}>Not Uploaded</Text>
                                                        )}
                                                    </View>
                                                </View>
                                            );
                                        })}
                                    </View>
                                </DetailSection>
                            </View>

                            {/* Timestamps */}
                            <View style={styles.modalSummaryCard}>
                                <InfoRow label="Created At" value={fmtDateTime(selectedLoading.created_at)} icon="clock" />
                                <InfoRow label="Updated At" value={fmtDateTime(selectedLoading.updated_at)} icon="refresh-cw" />
                            </View>

                        </ScrollView>
                    ) : null}
                </SafeAreaView>
            </Modal>

            {/* Floating Action Button (FAB) */}
            <View style={styles.fabContainer}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('AddLoading')}
                    style={styles.fabBtn}
                >
                    <View style={styles.fabIconInner}>
                        <Feather name="plus" size={24} color={COLORS.primary} />
                    </View>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    statsContainer: {
        paddingHorizontal: 15,
        marginTop: 15,
        gap: 10,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    statCard: {
        flex: 1,
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        borderWidth: 1,
        borderColor: '#e9ecef',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 4,
        elevation: 2,
    },
    statIconBg: {
        width: 36,
        height: 36,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statLabel: {
        fontSize: 9,
        fontWeight: '700',
        color: '#9ca3af',
        textTransform: 'uppercase',
    },
    statValue: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1a1f36',
        marginTop: 2,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        paddingHorizontal: 15,
        height: 48,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.02,
        shadowRadius: 3,
        elevation: 1,
    },
    searchInput: {
        ...FONTS.font,
        color: COLORS.title,
        flex: 1,
        marginLeft: 10,
        height: '100%',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        backgroundColor: COLORS.white,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        paddingHorizontal: 20,
    },
    emptyIconBg: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#eef0fb',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 15,
    },
    groupContainer: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderLeftWidth: 4,
        overflow: 'hidden',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 2,
    },
    groupHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
    },
    groupHeaderIconBg: {
        width: 36,
        height: 36,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    groupContractTitle: {
        ...FONTS.fontBold,
        fontSize: 13,
        color: COLORS.title,
    },
    groupContractSub: {
        ...FONTS.fontXs,
        color: '#9ca3af',
        marginTop: 2,
    },
    pillBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
        borderWidth: 1,
    },
    pillBadgeText: {
        fontSize: 9,
        fontWeight: '700',
    },
    inlineViewBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: COLORS.primary,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        marginLeft: 4,
    },
    inlineViewBtnText: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.white,
    },
    tripsListContainer: {
        backgroundColor: '#FAFAFB',
        borderTopWidth: 1,
        borderTopColor: '#f3f4f8',
        paddingVertical: 5,
    },
    tripRowItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f8',
    },
    tripBadge: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: '#EFF6FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    tripBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.primary,
    },
    tripTruckTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.title,
    },
    tripTruckSub: {
        fontSize: 9,
        color: '#9ca3af',
        marginTop: 1,
    },
    tripInvoiceLabel: {
        fontSize: 8,
        color: '#9ca3af',
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    tripInvoiceValue: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.title,
        marginTop: 1,
    },
    tripQtyBadge: {
        backgroundColor: '#FFFDF0',
        borderColor: '#F1B44C20',
        borderWidth: 1,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
    },
    tripQtyBadgeText: {
        fontSize: 9,
        fontWeight: '700',
        color: '#F1B44C',
    },
    tripMiniViewBtn: {
        padding: 5,
        backgroundColor: '#EFF6FF',
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#556ee620',
    },
    fabContainer: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        zIndex: 10,
    },
    fabBtn: {
        height: 60,
        width: 60,
        backgroundColor: COLORS.primary,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 6,
    },
    fabIconInner: {
        height: 32,
        width: 32,
        backgroundColor: COLORS.white,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },

    /* Modal Layout Styles */
    modalHeaderContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primary,
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    modalHeaderIconBg: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalHeaderTitle: {
        ...FONTS.fontBold,
        fontSize: 14,
        color: COLORS.white,
    },
    modalHeaderSubtitle: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 1,
    },
    modalCloseBtn: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalSummaryCard: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        padding: 14,
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 16,
        justifyContent: 'space-between',
    },
    infoRow: {
        minWidth: 90,
        gap: 2,
    },
    infoRowLabel: {
        fontSize: 8,
        color: '#9ca3af',
        fontWeight: '700',
        textTransform: 'uppercase',
        flexDirection: 'row',
        alignItems: 'center',
    },
    infoRowValue: {
        fontSize: 12,
        fontWeight: '700',
        color: '#374151',
    },
    modalCardSegment: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        padding: 16,
        marginBottom: 16,
    },
    detailSectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingBottom: 8,
        marginBottom: 12,
        borderBottomWidth: 1,
    },
    detailSectionIconBg: {
        width: 26,
        height: 26,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    detailSectionTitle: {
        ...FONTS.fontBold,
        fontSize: 13,
        color: '#1a1f36',
    },
    driverSectionGrid: {
        flexDirection: 'row',
        gap: 14,
        alignItems: 'center',
    },
    driverSectionBadgeBox: {
        backgroundColor: '#EEF2FF',
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 12,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 100,
    },
    driverBadgeLabel: {
        fontSize: 8,
        color: '#9ca3af',
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    driverBadgeValue: {
        fontSize: 13,
        fontWeight: '800',
        color: '#1a1f36',
        marginTop: 2,
    },
    tableHeaderRow: {
        flexDirection: 'row',
        backgroundColor: '#F9FAFB',
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    tableBodyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f8',
    },
    tableCol: {
        fontSize: 11,
        color: COLORS.title,
    },
    tableTotalRow: {
        flexDirection: 'row',
        paddingVertical: 10,
        paddingHorizontal: 10,
        backgroundColor: '#F9FAFB',
        borderTopWidth: 1,
        borderTopColor: COLORS.borderColor,
    },
    docRegistryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    docRegistryItem: {
        width: (width - 74) / 2, // dynamic two columns inside card with gap
        borderWidth: 1,
        borderRadius: 8,
        padding: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    docRegistryIconBg: {
        width: 28,
        height: 28,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    docRegistryLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: '#374151',
    },
    docRegistryActionText: {
        fontSize: 9,
        fontWeight: '800',
        color: '#0ab39c',
    },
    docRegistryPendingText: {
        fontSize: 9,
        color: '#9ca3af',
    },
});

export default AllLoading;
