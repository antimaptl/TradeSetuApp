import React from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// @ts-ignore
import Header from '../../../layout/Header';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import { COLORS } from '../../../constants/theme';
import { styles } from './styles';
import { AmendRequestUIProps, AmendRequestItem } from './types';

const TypedHeader = Header as any;
const TypedFeather = Feather as any;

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

const getFieldLabel = (fieldName: string) => {
    return FIELD_META[fieldName]?.label || fieldName?.replace(/_id$/g, '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Field';
};

const cleanValue = (val: any) => {
    if (val === null || val === undefined) return '—';
    const s = String(val);
    try {
        const parsed = JSON.parse(s);
        return String(parsed);
    } catch {
        return s.replace(/^"|"$/g, '');
    }
};

const DetailItem: React.FC<{ label: string; value: string; fullWidth?: boolean }> = ({ label, value, fullWidth = false }) => {
    return (
        <View style={[styles.detailItemContainer, { width: fullWidth ? '100%' : '48%' }]}>
            <Text style={styles.detailItemLabel}>{label}</Text>
            <Text style={styles.detailItemValue}>{value}</Text>
        </View>
    );
};

const DiffBadge: React.FC<{ label: string; original: string; amended: string }> = ({ label, original, amended }) => {
    return (
        <View style={styles.diffBadgeContainer}>
            <Text style={styles.diffBadgeLabel}>{label}</Text>
            <View style={styles.diffBadgeRow}>
                <View style={[styles.diffBadgeBlock, { backgroundColor: '#FCE8E6' }]}>
                    <Text style={[styles.diffBadgeText, { color: COLORS.danger }]}>{original}</Text>
                </View>
                <TypedFeather name="arrow-right" size={14} color={COLORS.text} style={{ opacity: 0.5 }} />
                <View style={[styles.diffBadgeBlock, { backgroundColor: '#E6F7ED' }]}>
                    <Text style={[styles.diffBadgeText, { color: '#00BA88' }]}>{amended}</Text>
                </View>
            </View>
        </View>
    );
};

export const AmendRequestUI: React.FC<AmendRequestUIProps> = ({
    searchText,
    setSearchText,
    refreshing,
    onRefresh,
    activeFilterTab,
    setActiveFilterTab,
    filteredRequests,
    historyData,
    isFetchingHistory,
    isLoading,
    openModal,
    stats,
    navigation,
}) => {
    return (
        <SafeAreaView style={styles.safeArea}>
            <TypedHeader
                titleLeft
                leftIcon={'back'}
                title={'Contract Amendments'}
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
                        <Text style={styles.headlineTitle}>Amendment Requests</Text>
                        <Text style={styles.headlineSubtitle}>Compare contract parameter adjustments and manage approvals.</Text>
                    </View>

                    {/* Stats Filter Cards with Horizontal Scroll */}
                    <View style={styles.statsContainer}>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.statsScrollGap}
                        >
                            {[
                                { label: "Total ARs", val: stats.total, color: COLORS.primary, bg: COLORS.primaryLight, key: 'all' },
                                { label: "Pending", val: stats.pending, color: '#FFB020', bg: '#FFF7E6', key: 'pending' },
                                { label: "Approved", val: stats.approved, color: '#00BA88', bg: '#E6F7ED', key: 'approved' },
                                { label: "Rejected", val: stats.rejected, color: COLORS.danger, bg: '#FFF0F5', key: 'rejected' },
                                { label: "History", val: stats.total, color: '#556EE6', bg: '#EEF0FB', key: 'history' }
                            ].map((stat, i) => {
                                const isActive = activeFilterTab === stat.key;
                                return (
                                    <TouchableOpacity
                                        key={i}
                                        onPress={() => setActiveFilterTab(stat.key)}
                                        activeOpacity={0.7}
                                        style={[styles.statCard, {
                                            backgroundColor: stat.bg,
                                            borderColor: isActive ? stat.color : 'rgba(0,0,0,0.03)',
                                            elevation: isActive ? 2 : 0
                                        }]}
                                    >
                                        <Text style={styles.statLabel}>{stat.label}</Text>
                                        <Text style={[styles.statValue, { color: stat.color }]}>{stat.val}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </View>

                    {/* Search */}
                    <View style={styles.searchContainer}>
                        <TypedFeather name="search" size={20} color={COLORS.primary} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search by ID, Contract, Seller or Buyer..."
                            placeholderTextColor={COLORS.label}
                            value={searchText}
                            onChangeText={setSearchText}
                        />
                    </View>

                    {/* List */}
                    {((isLoading && !refreshing) || (activeFilterTab === 'history' && isFetchingHistory)) ? (
                        <View style={styles.loadingBlock}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={styles.loadingText}>Loading...</Text>
                        </View>
                    ) : activeFilterTab === 'history' ? (
                        historyData.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <TypedFeather name="folder-minus" size={48} color={COLORS.primary} style={styles.emptyIcon} />
                                <Text style={styles.emptyTitle}>No Amendment History</Text>
                                <Text style={styles.emptySubtitle}>No history records found.</Text>
                            </View>
                        ) : (
                            historyData.map((contract: any) => {
                                return contract.amendments.map((amendment: any) => {
                                    const isOverdue = amendment.approval_deadline && new Date(amendment.approval_deadline) < new Date();
                                    const formattedDate = amendment.requested_at ? new Date(amendment.requested_at).toLocaleString('en-IN', {
                                        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                    }) : 'N/A';
                                    const formattedDeadline = amendment.approval_deadline ? new Date(amendment.approval_deadline).toLocaleString('en-IN', {
                                        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                    }) : 'N/A';

                                    let displayStatus = amendment.status || "Pending Approval";
                                    const s = String(displayStatus).toLowerCase();
                                    if (s === 'pending' || s === 'pending_approval' || s === 'pending approval') {
                                        displayStatus = "Pending Approval";
                                    } else if (s === 'approved' || s === 'accepted') {
                                        displayStatus = "Approved";
                                    } else if (s === 'rejected') {
                                        displayStatus = "Rejected";
                                    }

                                    const requestMock = {
                                        id: `Amendment #${amendment.id}`,
                                        amendment_id: amendment.id,
                                        contractId: contract.contract_number,
                                        contract_id: contract.contract_id,
                                        seller: "N/A",
                                        buyer: "N/A",
                                        status: displayStatus,
                                        fields: amendment.fields || [],
                                        date: formattedDate,
                                        approval_deadline: amendment.approval_deadline,
                                        seller_status: amendment.seller_status || "pending",
                                        buyer_status: amendment.buyer_status || "pending",
                                        action_needed: false
                                    };

                                    return (
                                        <View key={amendment.id} style={styles.historyCard}>
                                            {/* Header Row */}
                                            <View style={styles.historyHeader}>
                                                <View style={{ flex: 1, marginRight: 8 }}>
                                                    <Text style={styles.historyTitle}>{contract.contract_number}</Text>
                                                    <View style={styles.historyMetaRow}>
                                                        <Text style={styles.historyMetaText}>Amend #{amendment.amendment_number || 1}</Text>
                                                        <Text style={styles.historyMetaDot}>•</Text>
                                                        <Text style={styles.historyMetaText}>{formattedDate}</Text>
                                                    </View>
                                                </View>
                                                <View style={[styles.statusBadge, {
                                                    backgroundColor: displayStatus === 'Approved' ? '#D1FAE5' : (displayStatus === 'Rejected' ? '#FEE2E2' : '#FEF3C7'),
                                                    borderColor: displayStatus === 'Approved' ? '#10B98120' : (displayStatus === 'Rejected' ? '#EF444420' : '#F59E0B20')
                                                }]}>
                                                    <Text style={[styles.statusBadgeText, {
                                                        color: displayStatus === 'Approved' ? '#10B981' : (displayStatus === 'Rejected' ? '#EF4444' : '#F59E0B'),
                                                    }]}>{displayStatus}</Text>
                                                </View>
                                            </View>

                                            {/* Metadata banner */}
                                            <View style={styles.historyBanner}>
                                                <Text style={styles.bannerText}>
                                                    Requested: <Text style={styles.bannerBold}>{formattedDate}</Text>
                                                </Text>
                                                <Text style={styles.bannerText}>
                                                    Deadline: <Text style={[styles.bannerBold, isOverdue ? { color: '#EF4444' } : {}]}>{formattedDeadline}</Text>
                                                </Text>
                                            </View>

                                            {/* Contract Field Changes title */}
                                            <View style={styles.changesTitleRow}>
                                                <TypedFeather name="file-text" size={12} color="#556EE6" style={{ opacity: 0.8 }} />
                                                <Text style={styles.changesTitle}>
                                                    Contract Field Changes ({amendment.fields?.length || 0})
                                                </Text>
                                            </View>

                                            {/* Inline differences */}
                                            <View style={styles.changesList}>
                                                {amendment.fields && amendment.fields.map((f: any, i: number) => (
                                                    <View key={i} style={styles.changeBlock}>
                                                        <Text style={styles.changeLabel}>
                                                            {getFieldLabel(f.field_name)}
                                                        </Text>
                                                        <View style={styles.changeRow}>
                                                            <Text style={styles.oldValText}>
                                                                {cleanValue(f.old_value)}
                                                            </Text>
                                                            <TypedFeather name="arrow-right" size={10} color="#94A3B8" />
                                                            <Text style={styles.newValText}>
                                                                {cleanValue(f.new_value)}
                                                            </Text>
                                                        </View>
                                                    </View>
                                                ))}
                                            </View>

                                            {/* Bottom Action Button */}
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                onPress={() => navigation.navigate('AmendRequestDetails', { request: requestMock })}
                                                style={styles.detailsBtn}
                                            >
                                                <Text style={styles.detailsBtnText}>
                                                    View Complete Details
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                    );
                                });
                            })
                        )
                    ) : filteredRequests.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <TypedFeather name="folder-minus" size={48} color={COLORS.primary} style={styles.emptyIcon} />
                            <Text style={styles.emptyTitle}>No Amendment Requests</Text>
                            <Text style={styles.emptySubtitle}>No requests found for this filter.</Text>
                        </View>
                    ) : (
                        filteredRequests.map((item: AmendRequestItem) => {
                            const showOverdueBadge = item.approval_deadline && new Date(item.approval_deadline) < new Date();
                            return (
                                <View key={item.amendment_id} style={styles.card}>
                                    <View style={styles.cardHeader}>
                                        <View>
                                            <Text style={styles.cardId}>{item.id}</Text>
                                            <Text style={styles.cardRef}>Contract ID: {item.contractId}</Text>
                                        </View>
                                        <View style={[styles.statusBadge, {
                                            backgroundColor: item.status === 'Approved' ? '#D1FAE5' : (item.status === 'Rejected' ? '#FEE2E2' : '#FEF3C7'),
                                            borderColor: item.status === 'Approved' ? '#10B98120' : (item.status === 'Rejected' ? '#EF444420' : '#F59E0B20')
                                        }]}>
                                            <Text style={[styles.statusBadgeText, {
                                                color: item.status === 'Approved' ? '#10B981' : (item.status === 'Rejected' ? '#EF4444' : '#F59E0B'),
                                            }]}>{item.status}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.cardBody}>
                                        <View style={styles.cardRow}>
                                            <DetailItem label="Seller" value={item.seller} />
                                            <DetailItem label="Buyer" value={item.buyer} />
                                        </View>
                                        <View style={styles.cardRow}>
                                            <DetailItem label="Commodity" value={item.commodity} />
                                        </View>

                                        {/* Simple Quick Change View */}
                                        <Text style={styles.diffHeader}>Parameter Changes</Text>
                                        <View style={styles.diffList}>
                                            {item.fields && item.fields.length > 0 ? (
                                                item.fields.slice(0, 3).map((field, idx) => {
                                                    const label = FIELD_META[field.field_name]?.label || field.field_name;
                                                    const oldVal = field.old_value !== null && field.old_value !== undefined ? String(field.old_value) : '—';
                                                    const newVal = field.new_value !== null && field.new_value !== undefined ? String(field.new_value) : '—';
                                                    return (
                                                        <DiffBadge key={idx} label={label.toUpperCase()} original={oldVal} amended={newVal} />
                                                    );
                                                })
                                            ) : (
                                                <View style={{ gap: 6 }}>
                                                    <DiffBadge label="CONTRACT PRICE" original={item.originalPrice} amended={item.amendedPrice} />
                                                    <DiffBadge label="CONTRACT QUANTITY" original={String(item.originalQty || '—')} amended={String(item.amendedQty || '—')} />
                                                </View>
                                            )}
                                        </View>
                                    </View>

                                    <View style={styles.cardFooter}>
                                        <View style={styles.dateWrapper}>
                                            <TypedFeather name="calendar" size={14} color={COLORS.text} style={{ opacity: 0.8 }} />
                                            <Text style={styles.dateText}>{item.date}</Text>
                                        </View>
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            onPress={() => openModal(item)}
                                            style={styles.viewBtn}
                                        >
                                            <Text style={styles.viewBtnText}>View Details</Text>
                                            <TypedFeather name="arrow-right" size={14} color={COLORS.primary} />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};
