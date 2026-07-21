import React, { useState, useRef, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl, Modal, TouchableWithoutFeedback, Animated, Dimensions, Easing, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getAmendRequestsRequest } from '../../store/slices/contract/amendRequests/amendRequestsSlice';
import axiosInstance from '../../services/api/axiosInstance';
import CustomAlert from '../../components/Modal/CustomAlert';
import FilterTabs from '../../components/Filter/FilterTabs';

const { width } = Dimensions.get('window');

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

const cleanValue = (val) => {
    if (val === null || val === undefined) return '—';
    const s = String(val);
    try {
        const parsed = JSON.parse(s);
        return String(parsed);
    } catch {
        return s.replace(/^"|"$/g, '');
    }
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
            backgroundColor: '#FCFAF9',
            borderRadius: 12,
            padding: 10,
            borderWidth: 1,
            borderColor: '#F5EFF3',
            marginBottom: 8
        }}>
            <Text style={{ ...FONTS.fontXs, color: COLORS.primary, fontWeight: '700', fontSize: 11, marginBottom: 4 }}>{label}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ backgroundColor: '#FCE8E6', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                    <Text style={{ ...FONTS.fontXs, color: COLORS.danger, fontWeight: '600' }}>{original}</Text>
                </View>
                <Feather name="arrow-right" size={14} color={COLORS.text} style={{ opacity: 0.5 }} />
                <View style={{ backgroundColor: '#E6F7ED', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                    <Text style={{ ...FONTS.fontXs, color: '#00BA88', fontWeight: '600' }}>{amended}</Text>
                </View>
            </View>
        </View>
    );
};

const AmendRequest = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const [searchText, setSearchText] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [activeFilterTab, setActiveFilterTab] = useState('all');
    const [historyData, setHistoryData] = useState([]);
    const [isFetchingHistory, setIsFetchingHistory] = useState(false);

    useEffect(() => {
        if (activeFilterTab === 'history') {
            const fetchHistory = async () => {
                setIsFetchingHistory(true);
                try {
                    const res = await axiosInstance.get('/contract-amendment/contract/all');
                    if (res.data && res.data.success) {
                        setHistoryData(res.data.data || []);
                    }
                } catch (err) {
                    console.log("Error fetching history details", err);
                } finally {
                    setIsFetchingHistory(false);
                }
            };
            fetchHistory();
        }
    }, [activeFilterTab]);

    // Modal API States
    const [modalActiveTab, setModalActiveTab] = useState('revisions');
    const [apiContractDetails, setApiContractDetails] = useState(null);
    const [isFetchingDetails, setIsFetchingDetails] = useState(false);

    const modalTabs = [
        { name: 'revisions', label: 'Revisions' },
        { name: 'basic_info', label: 'Basic Info' },
        { name: 'party_info', label: 'Party Info' },
        { name: 'commodity', label: 'Commodity' }
    ];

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
        onConfirm: () => { }
    });

    // Redux state
    const { amendRequests: apiAmendRequests, isLoading, error } = useSelector(state => state.amendRequests);

    useEffect(() => {
        dispatch(getAmendRequestsRequest());
    }, [dispatch]);

    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getAmendRequestsRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Mapping Amend Requests dynamically from API response
    const amendRequests = useMemo(() => {
        const list = apiAmendRequests || [];
        return list.map((item, index) => {
            // Status formatting
            let status = item.my_status || item.status || "Pending Approval";
            if (typeof status === 'string') {
                if (status.toLowerCase() === "pending" || status.toLowerCase() === "pending approval" || status.toLowerCase() === "pending_approval" || status.toLowerCase() === "amendment pending") {
                    status = "Pending Approval";
                } else if (status.toLowerCase() === "approved" || status.toLowerCase() === "accepted") {
                    status = "Approved";
                } else if (status.toLowerCase() === "rejected") {
                    status = "Rejected";
                }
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

            // Extract changes from fields array dynamically
            const fields = item.fields || [];

            // Find price & quantity changes for the quick diff summary
            const priceField = fields.find(f => f.field_name === 'price' || f.field_name === 'rate');
            const qtyField = fields.find(f => f.field_name === 'quantity' || f.field_name === 'qty');

            const priceChanged = !!priceField;
            const originalPrice = priceField ? priceField.old_value : "—";
            const amendedPrice = priceField ? priceField.new_value : "—";

            const qtyChanged = !!qtyField;
            const originalQty = qtyField ? qtyField.old_value : "—";
            const amendedQty = qtyField ? qtyField.new_value : "—";

            return {
                id: item.amendment_id ? `Amendment #${item.amendment_id}` : `AR-2026-0${100 + index}`,
                amendment_id: item.amendment_id,
                contractId: item.contract_number || `CT-2026-0${index}`,
                contract_id: item.contract_id,
                seller: item.seller_entity || item.seller_name || "N/A",
                buyer: item.buyer_entity || item.buyer_name || "N/A",
                commodity: item.commodity_name || "N/A",
                status: status,
                originalPrice: originalPrice !== "—" ? `₹${originalPrice}` : "—",
                amendedPrice: amendedPrice !== "—" ? `₹${amendedPrice}` : "—",
                priceChanged: priceChanged,
                originalQty: originalQty,
                amendedQty: amendedQty,
                qtyChanged: qtyChanged,
                fields: fields,
                date: formattedDate,
                action_needed: item.action_needed,
                seller_status: item.seller_status || "pending",
                buyer_status: item.buyer_status || "pending",
                my_role: item.my_role || "seller",
                approval_deadline: item.approval_deadline,
            };
        });
    }, [apiAmendRequests]);

    const searchFilteredRequests = useMemo(() => {
        return amendRequests.filter(item =>
            item.id.toLowerCase().includes(searchText.toLowerCase()) ||
            item.contractId.toLowerCase().includes(searchText.toLowerCase()) ||
            item.seller.toLowerCase().includes(searchText.toLowerCase()) ||
            item.buyer.toLowerCase().includes(searchText.toLowerCase()) ||
            item.commodity.toLowerCase().includes(searchText.toLowerCase())
        );
    }, [amendRequests, searchText]);

    const stats = useMemo(() => {
        const total = searchFilteredRequests.length;
        const pending = searchFilteredRequests.filter(r => r.status === "Pending Approval").length;
        const approved = searchFilteredRequests.filter(r => r.status === "Approved").length;
        const rejected = searchFilteredRequests.filter(r => r.status === "Rejected").length;
        return { total, pending, approved, rejected };
    }, [searchFilteredRequests]);

    const filteredRequests = useMemo(() => {
        return searchFilteredRequests.filter(item => {
            if (activeFilterTab === 'pending') {
                return item.status === "Pending Approval";
            }
            if (activeFilterTab === 'approved') {
                return item.status === "Approved";
            }
            if (activeFilterTab === 'rejected') {
                return item.status === "Rejected";
            }
            return true; // 'all' or 'history'
        });
    }, [searchFilteredRequests, activeFilterTab]);

    const openModal = (request) => {
        navigation.navigate('AmendRequestDetails', { request });
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Contract Amendments'}
            />
            <ScrollView
                contentContainerStyle={{ paddingBottom: 40 }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            >
                <View style={GlobalStyleSheet.container}>

                    {/* Headline */}
                    <View style={{ marginVertical: 8 }}>
                        <Text style={{ ...FONTS.h4, color: COLORS.title, fontWeight: '700' }}>Amendment Requests</Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginTop: 2 }}>Compare contract parameter adjustments and manage approvals.</Text>
                    </View>

                    {/* Stats Filter Cards with Horizontal Scroll */}
                    <View style={{ marginVertical: 10 }}>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{
                                gap: 8,
                                paddingRight: 20
                            }}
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
                                        style={{
                                            width: 100,
                                            backgroundColor: stat.bg,
                                            borderRadius: 14,
                                            padding: 12,
                                            alignItems: 'center',
                                            borderWidth: 2,
                                            borderColor: isActive ? stat.color : 'rgba(0,0,0,0.03)',
                                            elevation: isActive ? 2 : 0
                                        }}
                                    >
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 10, fontWeight: '600', textTransform: 'uppercase' }}>{stat.label}</Text>
                                        <Text style={{ ...FONTS.h5, color: stat.color, fontWeight: '800', marginTop: 4 }}>{stat.val}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </View>

                    {/* Search */}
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
                            placeholder="Search by ID, Contract, Seller or Buyer..."
                            placeholderTextColor={COLORS.label}
                            value={searchText}
                            onChangeText={setSearchText}
                        />
                    </View>

                    {/* List */}
                    {((isLoading && !refreshing) || (activeFilterTab === 'history' && isFetchingHistory)) ? (
                        <View style={{ padding: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 15 }}>Loading...</Text>
                        </View>
                    ) : activeFilterTab === 'history' ? (
                        historyData.length === 0 ? (
                            <View style={{ padding: 40, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: '#EAEAEA' }}>
                                <Feather name="folder-minus" size={48} color={COLORS.primary} style={{ opacity: 0.4, marginBottom: 15 }} />
                                <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16 }}>No Amendment History</Text>
                                <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginTop: 4 }}>No history records found.</Text>
                            </View>
                        ) : (
                            historyData.map((contract) => {
                                return contract.amendments.map((amendment) => {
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
                                        <View key={amendment.id} style={{
                                            backgroundColor: COLORS.white,
                                            borderRadius: 16,
                                            marginBottom: 16,
                                            padding: 16,
                                            borderWidth: 1,
                                            borderColor: '#E2E8F0',
                                            shadowColor: '#0F172A',
                                            shadowOffset: { width: 0, height: 4 },
                                            shadowOpacity: 0.02,
                                            shadowRadius: 8,
                                            elevation: 2,
                                        }}>
                                            {/* Header Row */}
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                                <View style={{ flex: 1, marginRight: 8 }}>
                                                    <Text style={{ ...FONTS.fontBold, color: '#0F172A', fontSize: 16 }}>{contract.contract_number}</Text>
                                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 }}>
                                                        <Text style={{ ...FONTS.fontXs, color: '#64748B', fontWeight: '600' }}>Amend #{amendment.amendment_number || 1}</Text>
                                                        <Text style={{ ...FONTS.fontXs, color: '#CBD5E1' }}>•</Text>
                                                        <Text style={{ ...FONTS.fontXs, color: '#64748B' }}>{formattedDate}</Text>
                                                    </View>
                                                </View>
                                                <View style={{
                                                    backgroundColor: displayStatus === 'Approved' ? '#D1FAE5' : (displayStatus === 'Rejected' ? '#FEE2E2' : '#FEF3C7'),
                                                    paddingHorizontal: 10,
                                                    paddingVertical: 4,
                                                    borderRadius: 20,
                                                    borderWidth: 1,
                                                    borderColor: displayStatus === 'Approved' ? '#10B98120' : (displayStatus === 'Rejected' ? '#EF444420' : '#F59E0B20')
                                                }}>
                                                    <Text style={{
                                                        ...FONTS.fontXs,
                                                        color: displayStatus === 'Approved' ? '#10B981' : (displayStatus === 'Rejected' ? '#EF4444' : '#F59E0B'),
                                                        fontWeight: '700',
                                                        fontSize: 10
                                                    }}>{displayStatus}</Text>
                                                </View>
                                            </View>

                                            {/* Metadata banner */}
                                            <View style={{ backgroundColor: '#F8FAFC', borderRadius: 8, padding: 10, marginBottom: 12, gap: 4 }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#475569' }}>
                                                    Requested: <Text style={{ fontWeight: '700', color: '#0F172A' }}>{formattedDate}</Text>
                                                </Text>
                                                <Text style={{ ...FONTS.fontXs, color: '#475569' }}>
                                                    Deadline: <Text style={{ fontWeight: '700', color: isOverdue ? '#EF4444' : '#0F172A' }}>{formattedDeadline}</Text>
                                                </Text>
                                            </View>

                                            {/* Contract Field Changes title */}
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                                                <Feather name="file-text" size={12} color="#556EE6" style={{ opacity: 0.8 }} />
                                                <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: '#334155' }}>
                                                    Contract Field Changes ({amendment.fields?.length || 0})
                                                </Text>
                                            </View>

                                            {/* Inline differences */}
                                            <View style={{ gap: 8, marginBottom: 12 }}>
                                                {amendment.fields && amendment.fields.map((f, i) => (
                                                    <View key={i} style={{ backgroundColor: '#FCFDFE', borderWidth: 1, borderColor: '#F1F5F9', borderRadius: 8, padding: 8 }}>
                                                        <Text style={{ ...FONTS.fontXs, color: '#64748B', fontWeight: '700', fontSize: 10, textTransform: 'uppercase', marginBottom: 4 }}>
                                                            {getFieldLabel(f.field_name)}
                                                        </Text>
                                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                                            <Text style={{ ...FONTS.fontXs, color: '#EF4444', backgroundColor: '#FEE2E2', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' }}>
                                                                {cleanValue(f.old_value)}
                                                            </Text>
                                                            <Feather name="arrow-right" size={10} color="#94A3B8" />
                                                            <Text style={{ ...FONTS.fontXs, color: '#059669', backgroundColor: '#D1FAE5', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' }}>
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
                                                style={{
                                                    backgroundColor: '#F1F5F9',
                                                    borderWidth: 1,
                                                    borderColor: '#E2E8F0',
                                                    paddingVertical: 10,
                                                    borderRadius: 12,
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}
                                            >
                                                <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: '#475569' }}>
                                                    View Complete Details
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                    );
                                });
                            })
                        )
                    ) : filteredRequests.length === 0 ? (
                        <View style={{ padding: 40, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: '#EAEAEA' }}>
                            <Feather name="folder-minus" size={48} color={COLORS.primary} style={{ opacity: 0.4, marginBottom: 15 }} />
                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16 }}>No Amendment Requests</Text>
                            <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginTop: 4 }}>No amendment records found matching your filters.</Text>
                        </View>
                    ) : (
                        filteredRequests.map((req) => {
                            const isPending = req.status === "Pending Approval";
                            const isOverdue = req.approval_deadline && new Date(req.approval_deadline) < new Date();

                            if (activeFilterTab === 'history') {
                                return (
                                    <View key={req.id} style={{
                                        backgroundColor: COLORS.white,
                                        borderRadius: 16,
                                        marginBottom: 16,
                                        padding: 16,
                                        borderWidth: 1,
                                        borderColor: '#E2E8F0',
                                        shadowColor: '#0F172A',
                                        shadowOffset: { width: 0, height: 4 },
                                        shadowOpacity: 0.02,
                                        shadowRadius: 8,
                                        elevation: 2,
                                    }}>
                                        {/* Header Row */}
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                            <View style={{ flex: 1, marginRight: 8 }}>
                                                <Text style={{ ...FONTS.fontBold, color: '#0F172A', fontSize: 16 }}>{req.contractId}</Text>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#64748B', fontWeight: '600' }}>Amend #{req.amendment_number || 1}</Text>
                                                    <Text style={{ ...FONTS.fontXs, color: '#CBD5E1' }}>•</Text>
                                                    <Text style={{ ...FONTS.fontXs, color: '#64748B' }}>{req.date}</Text>
                                                </View>
                                            </View>
                                            <View style={{
                                                backgroundColor: req.status === 'Approved' ? '#D1FAE5' : (req.status === 'Rejected' ? '#FEE2E2' : '#FEF3C7'),
                                                paddingHorizontal: 10,
                                                paddingVertical: 4,
                                                borderRadius: 20,
                                                borderWidth: 1,
                                                borderColor: req.status === 'Approved' ? '#10B98120' : (req.status === 'Rejected' ? '#EF444420' : '#F59E0B20')
                                            }}>
                                                <Text style={{
                                                    ...FONTS.fontXs,
                                                    color: req.status === 'Approved' ? '#10B981' : (req.status === 'Rejected' ? '#EF4444' : '#F59E0B'),
                                                    fontWeight: '700',
                                                    fontSize: 10
                                                }}>{req.status}</Text>
                                            </View>
                                        </View>

                                        {/* Metadata banner */}
                                        <View style={{ backgroundColor: '#F8FAFC', borderRadius: 8, padding: 10, marginBottom: 12, gap: 4 }}>
                                            <Text style={{ ...FONTS.fontXs, color: '#475569' }}>
                                                Requested: <Text style={{ fontWeight: '700', color: '#0F172A' }}>{req.date}</Text>
                                            </Text>
                                            <Text style={{ ...FONTS.fontXs, color: '#475569' }}>
                                                Deadline: <Text style={{ fontWeight: '700', color: isOverdue ? '#EF4444' : '#0F172A' }}>
                                                    {req.approval_deadline ? new Date(req.approval_deadline).toLocaleString('en-IN', {
                                                        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                                    }) : 'N/A'}
                                                </Text>
                                            </Text>
                                        </View>

                                        {/* Contract Field Changes title */}
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                                            <Feather name="file-text" size={12} color="#556EE6" style={{ opacity: 0.8 }} />
                                            <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: '#334155' }}>
                                                Contract Field Changes ({req.fields?.length || 0})
                                            </Text>
                                        </View>

                                        {/* Inline differences */}
                                        <View style={{ gap: 8, marginBottom: 12 }}>
                                            {req.fields && req.fields.map((f, i) => (
                                                <View key={i} style={{ backgroundColor: '#FCFDFE', borderWidth: 1, borderColor: '#F1F5F9', borderRadius: 8, padding: 8 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#64748B', fontWeight: '700', fontSize: 10, textTransform: 'uppercase', marginBottom: 4 }}>
                                                        {getFieldLabel(f.field_name)}
                                                    </Text>
                                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                                        <Text style={{ ...FONTS.fontXs, color: '#EF4444', backgroundColor: '#FEE2E2', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' }}>
                                                            {f.old_value !== null && f.old_value !== undefined ? String(f.old_value).replace(/^"|"$/g, '') : '—'}
                                                        </Text>
                                                        <Feather name="arrow-right" size={10} color="#94A3B8" />
                                                        <Text style={{ ...FONTS.fontXs, color: '#059669', backgroundColor: '#D1FAE5', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' }}>
                                                            {f.new_value !== null && f.new_value !== undefined ? String(f.new_value).replace(/^"|"$/g, '') : '—'}
                                                        </Text>
                                                    </View>
                                                </View>
                                            ))}
                                        </View>

                                        {/* Bottom Action Button */}
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            onPress={() => navigation.navigate('AmendRequestDetails', { request: req })}
                                            style={{
                                                backgroundColor: '#F1F5F9',
                                                borderWidth: 1,
                                                borderColor: '#E2E8F0',
                                                paddingVertical: 10,
                                                borderRadius: 12,
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                        >
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: '#475569' }}>
                                                View Complete Details
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                );
                            }

                            return (
                                <View key={req.id} style={{
                                    borderRadius: 16,
                                    marginBottom: 16,
                                    padding: 16,
                                    borderWidth: 1,
                                    borderColor: req.action_needed ? '#FEF3C7' : '#E2E8F0',
                                    shadowColor: '#0F172A',
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.02,
                                    shadowRadius: 8,
                                    elevation: 2,
                                    backgroundColor: req.action_needed ? '#FFFDF5' : COLORS.white
                                }}>
                                    {/* Header Section */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                        <View style={{ flex: 1, marginRight: 8 }}>
                                            <Text style={{ ...FONTS.fontBold, color: '#0F172A', fontSize: 16 }}>{req.contractId}</Text>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#64748B', fontWeight: '600' }}>Amend #{req.amendment_number || 1}</Text>
                                                <Text style={{ ...FONTS.fontXs, color: '#CBD5E1' }}>•</Text>
                                                <Text style={{ ...FONTS.fontXs, color: '#64748B' }}>{req.date}</Text>
                                            </View>
                                        </View>
                                        <View style={{ alignItems: 'flex-end', gap: 6 }}>
                                            {/* Overall Status Badge */}
                                            <View style={{
                                                backgroundColor: req.status === 'Approved' ? '#D1FAE5' : (req.status === 'Rejected' ? '#FEE2E2' : '#FEF3C7'),
                                                paddingHorizontal: 10,
                                                paddingVertical: 4,
                                                borderRadius: 20,
                                                borderWidth: 1,
                                                borderColor: req.status === 'Approved' ? '#10B98120' : (req.status === 'Rejected' ? '#EF444420' : '#F59E0B20')
                                            }}>
                                                <Text style={{
                                                    ...FONTS.fontXs,
                                                    color: req.status === 'Approved' ? '#10B981' : (req.status === 'Rejected' ? '#EF4444' : '#F59E0B'),
                                                    fontWeight: '700',
                                                    fontSize: 10
                                                }}>{req.status}</Text>
                                            </View>
                                        </View>
                                    </View>

                                    {/* Middle Section: Changed Parameter Tags */}
                                    <View style={{
                                        flexDirection: 'row',
                                        flexWrap: 'wrap',
                                        gap: 6,
                                        borderTopWidth: 1,
                                        borderBottomWidth: 1,
                                        borderColor: '#E2E8F0',
                                        paddingVertical: 10,
                                        marginVertical: 4,
                                        alignItems: 'center'
                                    }}>
                                        <Text style={{ ...FONTS.fontXs, color: '#64748B', fontWeight: '600', marginRight: 4 }}>Changes:</Text>
                                        {req.fields && req.fields.map((f, i) => (
                                            <View key={i} style={{
                                                backgroundColor: '#F1F5F9',
                                                paddingHorizontal: 8,
                                                paddingVertical: 3,
                                                borderRadius: 6,
                                                borderWidth: 1,
                                                borderColor: '#E2E8F0',
                                            }}>
                                                <Text style={{ ...FONTS.fontXs, fontSize: 10, color: '#475569', fontWeight: '600' }}>
                                                    {getFieldLabel(f.field_name)}
                                                </Text>
                                            </View>
                                        ))}
                                    </View>

                                    {/* Action Banner / Indicators */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 }}>
                                        <Text style={{ ...FONTS.fontXs, color: '#64748B' }}>
                                            Role: <Text style={{ color: '#0F172A', fontWeight: '700', textTransform: 'capitalize' }}>{req.my_role}</Text>
                                        </Text>
                                        
                                        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                                            {isOverdue && (
                                                <View style={{
                                                    backgroundColor: '#FEE2E2',
                                                    paddingHorizontal: 8,
                                                    paddingVertical: 3,
                                                    borderRadius: 6,
                                                }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#EF4444', fontWeight: '700', fontSize: 9 }}>Overdue</Text>
                                                </View>
                                            )}
                                            {req.action_needed && (
                                                <View style={{
                                                    backgroundColor: '#FEF3C7',
                                                    paddingHorizontal: 8,
                                                    paddingVertical: 3,
                                                    borderRadius: 6,
                                                }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#D97706', fontWeight: '700', fontSize: 9 }}>Action Needed</Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>

                                    {/* Action Button */}
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        onPress={() => navigation.navigate('AmendRequestDetails', { request: req })}
                                        style={{
                                            backgroundColor: req.action_needed ? COLORS.primary : '#F1F5F9',
                                            borderWidth: req.action_needed ? 0 : 1,
                                            borderColor: '#E2E8F0',
                                            paddingVertical: 11,
                                            borderRadius: 12,
                                            flexDirection: 'row',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            gap: 6,
                                            marginTop: 6
                                        }}
                                    >
                                        <Feather 
                                            name={req.action_needed ? "edit-2" : "eye"} 
                                            size={14} 
                                            color={req.action_needed ? COLORS.white : '#475569'} 
                                        />
                                        <Text style={{ 
                                            ...FONTS.fontSm, 
                                            fontWeight: '700', 
                                            color: req.action_needed ? COLORS.white : '#475569' 
                                        }}>
                                            {req.action_needed ? 'Review & Respond' : 'View Details'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            );
                        })
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({});

export default AmendRequest;
