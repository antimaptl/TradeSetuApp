import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Alert, Modal, TextInput } from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getContractDetailsRequest, resetContractDetails } from '../../store/slices/contract/contractDetails/contractDetailsSlice';
import { SafeAreaView } from 'react-native-safe-area-context';
import axiosInstance from '../../services/api/axiosInstance';
import FilterTabs from '../../components/Filter/FilterTabs';

const ContractDetails = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const dispatch = useDispatch();
    const { contractId } = route.params || {};
    const [activeTab, setActiveTab] = useState('All');
    const [refreshing, setRefreshing] = useState(false);

    // Local data states for other tabs
    const [localLoadings, setLocalLoadings] = useState([]);
    const [localLoadingsLoading, setLocalLoadingsLoading] = useState(false);

    const [localBilties, setLocalBilties] = useState([]);
    const [localBiltiesLoading, setLocalBiltiesLoading] = useState(false);

    const [localCancelRequests, setLocalCancelRequests] = useState([]);
    const [localCancelRequestsLoading, setLocalCancelRequestsLoading] = useState(false);

    const [localAmendRequests, setLocalAmendRequests] = useState([]);
    const [localAmendRequestsLoading, setLocalAmendRequestsLoading] = useState(false);

    const [localTransportRequests, setLocalTransportRequests] = useState([]);
    const [localTransportRequestsLoading, setLocalTransportRequestsLoading] = useState(false);

    // Cancel Request Action Modal States
    const [cancelModalVisible, setCancelModalVisible] = useState(false);
    const [selectedCancelRequest, setSelectedCancelRequest] = useState(null);
    const [cancelRemarks, setCancelRemarks] = useState('');
    const [cancelActionLoading, setCancelActionLoading] = useState(false);

    // Amend Request Action Modal States
    const [amendRespondModalVisible, setAmendRespondModalVisible] = useState(false);
    const [selectedAmendRequest, setSelectedAmendRequest] = useState(null);
    const [amendAction, setAmendAction] = useState('accepted'); // 'accepted' or 'rejected'
    const [amendRemarks, setAmendRemarks] = useState('');
    const [amendActionLoading, setAmendActionLoading] = useState(false);

    // Redux state
    const { contract, isLoading, error } = useSelector(state => state.contractDetails);

    // Fetch additional data dynamically
    const fetchAdditionalData = async (cId) => {
        if (!cId) return;

        // Helper to extract array robustly
        const getArray = (res, key) => {
            const body = res?.data;
            if (!body) return [];
            if (Array.isArray(body)) return body;
            
            // Check body.data
            const data = body.data;
            if (Array.isArray(data)) return data;
            if (data && typeof data === 'object') {
                if (key && Array.isArray(data[key])) return data[key];
                if (Array.isArray(data.data)) return data.data;
            }

            // Check body[key]
            if (key && Array.isArray(body[key])) return body[key];
            if (Array.isArray(body.data)) return body.data;

            return [];
        };

        // Fetch Loadings
        setLocalLoadingsLoading(true);
        try {
            const res = await axiosInstance.get(`/contract-loading/by-contract/${cId}`);
            const list = getArray(res, 'loadings');
            setLocalLoadings(list);
        } catch (err) {
            console.warn('Error fetching loadings:', err);
        } finally {
            setLocalLoadingsLoading(false);
        }

        // Fetch Bilties
        setLocalBiltiesLoading(true);
        try {
            const res = await axiosInstance.get(`/bilty-proxy/view-by-contract/${cId}`);
            const list = getArray(res, 'data');
            setLocalBilties(list);
        } catch (err) {
            console.warn('Error fetching bilties:', err);
        } finally {
            setLocalBiltiesLoading(false);
        }

        // Fetch Cancel Requests
        setLocalCancelRequestsLoading(true);
        try {
            const res = await axiosInstance.get('/contract-cancellation/my-pending');
            const list = getArray(res, 'data');
            const filtered = list.filter(r => String(r.contract_id) === String(cId));
            setLocalCancelRequests(filtered);
        } catch (err) {
            console.warn('Error fetching cancel requests:', err);
        } finally {
            setLocalCancelRequestsLoading(false);
        }

        // Fetch Amend Requests
        setLocalAmendRequestsLoading(true);
        try {
            const res = await axiosInstance.get('/contract-amendment/my-pending');
            const list = getArray(res, 'data');
            const filtered = list.filter(r => String(r.contract_id) === String(cId));
            setLocalAmendRequests(filtered);
        } catch (err) {
            console.warn('Error fetching amend requests:', err);
        } finally {
            setLocalAmendRequestsLoading(false);
        }

        // Fetch Transport Requests
        setLocalTransportRequestsLoading(true);
        try {
            const res = await axiosInstance.get(`/transport/check-by-contract/${cId}`);
            const body = res?.data;
            let list = [];
            if (body) {
                const payload = body.data !== undefined ? body.data : body;
                if (Array.isArray(payload)) {
                    list = payload;
                } else if (Array.isArray(payload?.requests)) {
                    list = payload.requests;
                } else if (Array.isArray(payload?.data)) {
                    list = payload.data;
                } else if (payload?.request?.id) {
                    list = [payload.request];
                } else if (payload?.request) {
                    list = [payload.request];
                }
            }
            setLocalTransportRequests(list);
        } catch (err) {
            console.warn('Error fetching transport requests:', err);
        } finally {
            setLocalTransportRequestsLoading(false);
        }
    };

    // Fetch contract details on mount
    useEffect(() => {
        if (contractId) {
            dispatch(getContractDetailsRequest(contractId));
            fetchAdditionalData(contractId);
        }

        return () => {
            dispatch(resetContractDetails());
        };
    }, [contractId, dispatch]);

    // Refresh handler
    const onRefresh = () => {
        if (contractId) {
            setRefreshing(true);
            dispatch(getContractDetailsRequest(contractId));
            fetchAdditionalData(contractId);
            setTimeout(() => setRefreshing(false), 1000);
        }
    };

    // Helper function to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    // Helper function to format date range
    const formatDateRange = (from, to) => {
        if (!from || !to) return 'N/A';
        try {
            const fromDate = formatDate(from);
            const toDate = formatDate(to);
            return `${fromDate} to ${toDate}`;
        } catch {
            return 'N/A';
        }
    };

    const handleCancelRequestSubmit = async () => {
        if (!selectedCancelRequest) return;
        if (selectedCancelRequest.action === 'rejected' && !cancelRemarks.trim()) {
            Alert.alert('Validation Error', 'Please provide a reason for rejecting.');
            return;
        }
        setCancelActionLoading(true);
        try {
            await axiosInstance.put('/contract-cancellation/acknowledge', {
                contract_id: selectedCancelRequest.contract_id,
                action: selectedCancelRequest.action,
                remarks: cancelRemarks
            });
            Alert.alert('Success', `Cancellation request ${selectedCancelRequest.action} successfully.`);
            setCancelModalVisible(false);
            setCancelRemarks('');
            setSelectedCancelRequest(null);
            fetchAdditionalData(contractId);
        } catch (err) {
            console.error('Error acknowledging cancellation:', err);
            Alert.alert('Error', err.response?.data?.message || err.message || 'Action failed');
        } finally {
            setCancelActionLoading(false);
        }
    };

    const handleAmendRequestSubmit = async () => {
        if (!selectedAmendRequest) return;
        setAmendActionLoading(true);
        try {
            await axiosInstance.put(`/contract-amendment/${selectedAmendRequest.amendment_id}/respond`, {
                action: amendAction,
                remarks: amendRemarks
            });
            Alert.alert('Success', `Amendment request ${amendAction} successfully.`);
            setAmendRespondModalVisible(false);
            setAmendRemarks('');
            setSelectedAmendRequest(null);
            fetchAdditionalData(contractId);
        } catch (err) {
            console.error('Error responding to amendment:', err);
            Alert.alert('Error', err.response?.data?.message || err.message || 'Action failed');
        } finally {
            setAmendActionLoading(false);
        }
    };

    const StatusBadge = ({ status }) => {
        let color = COLORS.success;
        let bg = COLORS.greenAlertBg;
        const lowStatus = (status || '').toLowerCase();
        if (lowStatus === 'pending') { color = COLORS.orangeText; bg = COLORS.orangeBg; }
        if (lowStatus === 'cancelled' || lowStatus === 'cancellation_requested') { color = COLORS.danger; bg = COLORS.redAlertBg; }

        const displayStatus = (status || '').replace(/_/g, ' ');

        return (
            <View style={{ backgroundColor: bg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, flexShrink: 1 }}>
                <Text style={{ ...FONTS.fontXs, fontWeight: 'bold', color: color, textTransform: 'uppercase', textAlign: 'center' }}>
                    <Feather name={lowStatus === 'active' ? 'check-circle' : 'clock'} size={10} /> {displayStatus}
                </Text>
            </View>
        );
    };

    const SectionHeader = ({ icon, title, count }) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 18, marginTop: 5, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F0F5FA' }}>
            <View style={{ backgroundColor: 'rgba(85,110,230,0.1)', padding: 8, borderRadius: 8, marginRight: 12 }}>
                <Feather name={icon} size={18} color={COLORS.primary} />
            </View>
            <Text style={{ ...FONTS.h5, color: COLORS.primary, fontWeight: '700' }}>{title} {count ? `(${count})` : ''}</Text>
        </View>
    );

    const InfoRow = ({ label, value, icon, fullWidth }) => (
        <View style={{ marginBottom: 16, width: fullWidth ? '100%' : '48%', borderBottomWidth: 1, borderBottomColor: '#F0F5FA', paddingBottom: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                {icon && <Feather name={icon} size={14} color={COLORS.primary} style={{ marginRight: 6, opacity: 0.8 }} />}
                <Text style={{ ...FONTS.fontXs, color: COLORS.text, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: '600' }}>{label}</Text>
            </View>
            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginTop: 2 }}>{value || '-'}</Text>
        </View>
    );

    const tabs = [
        { name: 'All', icon: 'layers' },
        { name: 'Overview', icon: 'grid' },
        { name: 'Parties', icon: 'users' },
        { name: 'Delivery', icon: 'truck' },
        { name: 'Commodity', icon: 'box' },
        { name: 'Invoices', icon: 'file-text' },
        { name: 'Transport', icon: 'navigation' },
        { name: 'Amend', icon: 'edit' },
        { name: 'Cancel', icon: 'x-circle' },
        { name: 'Settlement', icon: 'shuffle' },
        { name: 'Loading', icon: 'upload' },
        { name: 'Unloading', icon: 'download' },
        { name: 'Bilty', icon: 'file' },
    ];

    // Loading state
    if (isLoading && !contract && !refreshing) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
                <Header titleLeft leftIcon={'back'} title={'Contract Details'} />
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 15 }}>Loading contract details...</Text>
                </View>
            </SafeAreaView>
        );
    }

    // Error state
    if (error && !contract) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
                <Header titleLeft leftIcon={'back'} title={'Contract Details'} />
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 }}>
                    <Feather name="alert-circle" size={64} color={COLORS.danger} />
                    <Text style={{ ...FONTS.h5, color: COLORS.danger, marginTop: 20, textAlign: 'center' }}>Error Loading Contract</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10, textAlign: 'center' }}>{error}</Text>
                    <TouchableOpacity
                        onPress={() => contractId && dispatch(getContractDetailsRequest(contractId))}
                        style={{ marginTop: 25, paddingHorizontal: 30, paddingVertical: 12, backgroundColor: COLORS.primary, borderRadius: 8 }}
                    >
                        <Text style={{ ...FONTS.font, color: COLORS.white, fontWeight: '600' }}>Retry</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // No contract data
    if (!contract) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
                <Header titleLeft leftIcon={'back'} title={'Contract Details'} />
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 }}>
                    <Feather name="file-text" size={64} color={COLORS.text} />
                    <Text style={{ ...FONTS.h5, color: COLORS.title, marginTop: 20 }}>No Contract Found</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10, textAlign: 'center' }}>The requested contract could not be found.</Text>
                </View>
            </SafeAreaView>
        );
    }

    // Extract contract data with fallbacks
    const contractData = {
        id: contract.contract_number || contract.id || contractId || 'N/A',
        createdDate: formatDate(contract.createdAt || contract.created_at),
        status: contract.status || 'active',
        basicInfo: {
            contractNumber: contract.contract_number || 'N/A',
            brokerFor: contract.broker_for || 'N/A',
            transportation: contract.transportation_by || 'N/A',
            incoterm: contract.incoterm || 'N/A',
            entity: contract.entity_name || 'N/A',
            createdAt: contract.created_at || contract.createdAt || null,
            updatedAt: contract.updated_at || contract.updatedAt || null,
        },
        parties: {
            seller: {
                name: contract.seller_name || 'N/A',
                rep: contract.seller_representative_name || 'N/A',
                broker: contract.seller_broker_name || 'N/A',
                brokerRep: contract.seller_broker_representative_name || 'N/A',
                brokerage: contract.seller_brokerage_amount ? `₹${contract.seller_brokerage_amount} per ${contract.seller_brokerage_amount_unit}` : null
            },
            buyer: {
                name: contract.buyer_name || 'N/A',
                rep: contract.buyer_representative_name || 'N/A',
                broker: contract.buyer_broker_name || 'N/A',
                brokerRep: contract.buyer_broker_representative_name || 'N/A',
                brokerage: contract.buyer_brokerage_amount ? `₹${contract.buyer_brokerage_amount} per ${contract.buyer_brokerage_amount_unit}` : null
            }
        },
        commodities: (contract.commodityDetails || contract.commodities || []).map(item => ({
            name: item.commodity_name || 'N/A',
            subcategory: item.commodity_subcategory_name || 'N/A',
            variety: item.commodity_variety_name || 'N/A',
            price: `₹${item.price || 0} per ${item.price_unit || 'unit'}`,
            quantity: `${item.quantity || 0} ${item.quantity_unit || ''}`,
            tolerance: item.quantity_tolerance ? `${item.quantity_tolerance}%` : 'N/A',
            qualityType: item.quality_rebate_schedule_type || 'N/A',
            scheduleName: item.quality_rebate_schedule_name || null,
            image: item.image_url || item.image || null,
            file: item.file_path || null,
            rebateDetails: item.quality_rebate_details || null
        })),
        delivery: {
            origin: contract.origin || 'N/A',
            destination: contract.destination || 'N/A',
            deliveryBasis: contract.delivery_basis || 'N/A',
            period: formatDateRange(contract.delivery_period_from, contract.delivery_period_to),
            finalQuantity: contract.quantity_quality_final_at || 'N/A'
        },
        payment: {
            term: contract.payment_term || 'N/A',
            freeTime: contract.free_time ? `${contract.free_time} ${contract.free_time_unit || ''}` : 'N/A',
            demurrage: contract.demurrage ? `${contract.demurrage} ${contract.demurrage_unit || ''}` : 'N/A'
        },
        otherTerms: contract.others_terms || 'N/A'
    };

    const renderInvoicesSection = () => {
        const invoices = contract.invoices || contract.invoiceDetails || [];
        return (
            <View style={styles.card}>
                <SectionHeader icon="file-text" title={`Invoice Details (${invoices.length})`} />
                {invoices.length > 0 ? (
                    <View style={{ marginTop: 10 }}>
                        {invoices.map((inv, idx) => (
                            <View key={inv.id || idx} style={styles.listItem}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>Invoice: {inv.invoice_number || '—'}</Text>
                                    <StatusBadge status={inv.status} />
                                </View>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Amount: ₹{parseFloat(inv.amount || 0).toLocaleString('en-IN')}</Text>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Date: {formatDate(inv.created_at)}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                ) : (
                    <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 15 }}>No invoices found for this contract.</Text>
                )}
            </View>
        );
    };

    const renderTransportSection = () => {
        return (
            <View style={styles.card}>
                <SectionHeader icon="navigation" title={`Transport Requests (${localTransportRequests.length})`} />
                {localTransportRequestsLoading ? (
                    <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 15 }} />
                ) : localTransportRequests.length > 0 ? (
                    <View style={{ marginTop: 10 }}>
                        {localTransportRequests.map((req, idx) => (
                            <TouchableOpacity
                                key={req.id || idx}
                                onPress={() => navigation.navigate('TransportRequestDetails', { requestId: req.id })}
                                style={styles.listItem}
                            >
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text style={{ ...FONTS.fontBold, color: COLORS.primary }}>{req.request_number || `REQ-${req.id}`}</Text>
                                    <StatusBadge status={req.status} />
                                </View>
                                <Text style={{ ...FONTS.fontSm, color: COLORS.title, marginTop: 6, fontWeight: '700' }}>
                                    {req.origin || '—'} → {req.destination || '—'}
                                </Text>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 8 }}>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Invited: {req.transporters_invited ?? (req.transporters?.length || 0)}</Text>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Proposals: {req.proposals_received ?? (req.proposals?.length || 0)}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                ) : (
                    <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 15 }}>No transport requests found for this contract.</Text>
                )}
            </View>
        );
    };

    const renderLoadingSection = () => {
        const loadingsList = localLoadings.length > 0 ? localLoadings : (contract.loadings || contract.loadingDetails || contract.loading_details || []);
        return (
            <View style={styles.card}>
                <SectionHeader icon="upload" title={`Loading Details (${loadingsList.length})`} />
                {localLoadingsLoading ? (
                    <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 15 }} />
                ) : loadingsList.length > 0 ? (
                    <View style={{ marginTop: 10 }}>
                        {loadingsList.map((ld, idx) => (
                            <View key={ld.id || idx} style={styles.listItem}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text style={{ ...FONTS.fontBold, color: COLORS.title }}>Loading ID: #{ld.id}</Text>
                                    <StatusBadge status={ld.status} />
                                </View>
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 8 }}>
                                    <InfoRow label="Truck No." value={ld.truck_no || ld.truck_number || ld.vehicle_number} icon="truck" />
                                    <InfoRow label="Quantity" value={ld.loaded_quantity ? `${ld.loaded_quantity} ${ld.loaded_quantity_unit || ''}` : '—'} icon="box" />
                                    <InfoRow label="Driver" value={ld.driver_name || '—'} icon="user" />
                                    <InfoRow label="Date" value={formatDate(ld.date_of_loading || ld.loading_date || ld.created_at)} icon="calendar" />
                                </View>
                            </View>
                        ))}
                    </View>
                ) : (
                    <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 15 }}>No loading details found.</Text>
                )}
            </View>
        );
    };

    const renderUnloadingSection = () => {
        const unloadings = contract.unloadings || contract.unloadingDetails || [];
        return (
            <View style={styles.card}>
                <SectionHeader icon="download" title={`Unloading Details (${unloadings.length})`} />
                {unloadings.length > 0 ? (
                    <View style={{ marginTop: 10 }}>
                        {unloadings.map((ul, idx) => (
                            <View key={ul.id || idx} style={styles.listItem}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text style={{ ...FONTS.fontBold, color: COLORS.title }}>Unloading ID: #{ul.id}</Text>
                                    <StatusBadge status={ul.status} />
                                </View>
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 8 }}>
                                    <InfoRow label="Received Qty" value={ul.received_quantity ? `${ul.received_quantity} ${ul.quantity_unit || ''}` : '—'} icon="box" />
                                    <InfoRow label="Date" value={formatDate(ul.unloading_date || ul.created_at)} icon="calendar" />
                                </View>
                            </View>
                        ))}
                    </View>
                ) : (
                    <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 15 }}>No unloading details found.</Text>
                )}
            </View>
        );
    };

    const renderBiltySection = () => {
        return (
            <View style={styles.card}>
                <SectionHeader icon="file" title={`Bilty List (${localBilties.length})`} />
                {localBiltiesLoading ? (
                    <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 15 }} />
                ) : localBilties.length > 0 ? (
                    <View style={{ marginTop: 10 }}>
                        {localBilties.map((b, idx) => (
                            <View key={b.id || idx} style={[styles.listItem, { borderLeftWidth: 3, borderLeftColor: b.transporter_approved ? COLORS.success : COLORS.warning }]}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                    <Text style={{ ...FONTS.fontBold, color: COLORS.title }}>{b.bilty_number || `Bilty #${b.id}`}</Text>
                                    <View style={{ backgroundColor: b.transporter_approved ? COLORS.greenAlertBg : COLORS.orangeBg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}>
                                        <Text style={{ ...FONTS.fontXs, color: b.transporter_approved ? COLORS.success : COLORS.warning, fontWeight: '700' }}>
                                            {b.transporter_approved ? 'Approved' : 'Pending'}
                                        </Text>
                                    </View>
                                </View>
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                    <InfoRow label="Truck" value={b.truck_number || 'N/A'} icon="truck" />
                                    <InfoRow label="Driver" value={b.driver_name || 'N/A'} icon="user" />
                                    <InfoRow label="Freight" value={b.total_freight ? `₹${parseFloat(b.total_freight).toLocaleString('en-IN')}` : 'N/A'} icon="credit-card" />
                                    <InfoRow label="Date" value={formatDate(b.bilty_date)} icon="calendar" />
                                </View>
                                {b.pdf_url && (
                                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 10 }}>
                                        <TouchableOpacity
                                            onPress={() => {
                                                Alert.alert('Bilty PDF Link', `View or copy the link below:\n\n${b.pdf_url}`);
                                            }}
                                            style={{ flex: 1, backgroundColor: COLORS.primaryLight, paddingVertical: 8, borderRadius: 6, alignItems: 'center' }}
                                        >
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.primary, fontWeight: '700' }}>View PDF Link</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </View>
                        ))}
                    </View>
                ) : (
                    <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 15 }}>No bilties found for this contract.</Text>
                )}
            </View>
        );
    };

    const renderCancelSection = () => {
        return (
            <View style={styles.card}>
                <SectionHeader icon="x-circle" title={`Cancel Requests (${localCancelRequests.length})`} />
                {localCancelRequestsLoading ? (
                    <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 15 }} />
                ) : localCancelRequests.length > 0 ? (
                    <View style={{ marginTop: 10 }}>
                        {localCancelRequests.map((req, idx) => {
                            const myRole = req.my_role || 'seller';
                            const actionNeeded = req.action_needed === true && req.my_status === 'pending';
                            return (
                                <View key={req.id || idx} style={styles.listItem}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                        <Text style={{ ...FONTS.fontBold, color: COLORS.title }}>Cancel ID: #{req.cancellation_id || req.id}</Text>
                                        <View style={{ backgroundColor: COLORS.orangeBg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.orangeText, fontWeight: '700' }}>My Status: {req.my_status}</Text>
                                        </View>
                                    </View>
                                    <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginBottom: 4 }}>Role: <Text style={{ fontWeight: 'bold' }}>{myRole}</Text></Text>
                                    <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginBottom: 6 }}>Reason: <Text style={{ fontStyle: 'italic' }}>{req.cancellation_reason || 'No reason provided'}</Text></Text>
                                    <View style={{ backgroundColor: '#f9f9f9', padding: 8, borderRadius: 6, marginBottom: 10 }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Seller Status: {req.seller_status}</Text>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginTop: 2 }}>Buyer Status: {req.buyer_status}</Text>
                                    </View>
                                    {actionNeeded && (
                                        <View style={{ flexDirection: 'row', gap: 10, marginTop: 5 }}>
                                            <TouchableOpacity
                                                onPress={() => {
                                                    setSelectedCancelRequest({ ...req, action: 'accepted' });
                                                    setCancelRemarks('');
                                                    setCancelModalVisible(true);
                                                }}
                                                style={{ flex: 1, backgroundColor: COLORS.success, paddingVertical: 8, borderRadius: 6, alignItems: 'center' }}
                                            >
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.white, fontWeight: '700' }}>Accept</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                onPress={() => {
                                                    setSelectedCancelRequest({ ...req, action: 'rejected' });
                                                    setCancelRemarks('');
                                                    setCancelModalVisible(true);
                                                }}
                                                style={{ flex: 1, backgroundColor: COLORS.danger, paddingVertical: 8, borderRadius: 6, alignItems: 'center' }}
                                            >
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.white, fontWeight: '700' }}>Reject</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                </View>
                            );
                        })}
                    </View>
                ) : (
                    <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 15 }}>No cancellation requests found.</Text>
                )}
            </View>
        );
    };

    const renderAmendSection = () => {
        const FIELD_LABELS = {
            delivery_period_from: "Delivery From",
            delivery_period_to: "Delivery To",
            payment_term: "Payment Term",
            incoterm: "Incoterm",
            origin: "Origin",
            destination: "Destination",
            delivery_basis: "Delivery Basis",
            transportation_by: "Transportation By",
            quantity_quality_final_at: "Qty/Quality Final At",
            others_terms: "Other Terms",
            broker_for: "Broker For",
        };

        return (
            <View style={styles.card}>
                <SectionHeader icon="edit" title={`Amendment Requests (${localAmendRequests.length})`} />
                {localAmendRequestsLoading ? (
                    <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 15 }} />
                ) : localAmendRequests.length > 0 ? (
                    <View style={{ marginTop: 10 }}>
                        {localAmendRequests.map((req, idx) => {
                            const fields = req.fields || [];
                            const actionNeeded = req.action_needed === true && req.my_status === 'pending';
                            return (
                                <View key={req.id || idx} style={styles.listItem}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                        <Text style={{ ...FONTS.fontBold, color: COLORS.title }}>Amend ID: #{req.amendment_id}</Text>
                                        <View style={{ backgroundColor: COLORS.orangeBg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.orangeText, fontWeight: '700' }}>My Status: {req.my_status}</Text>
                                        </View>
                                    </View>
                                    <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginBottom: 4 }}>Role: <Text style={{ fontWeight: 'bold' }}>{req.my_role}</Text></Text>
                                    <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: 'bold', marginTop: 8, marginBottom: 4 }}>Changes list:</Text>
                                    {fields.map((f, fIdx) => {
                                        const label = FIELD_LABELS[f.field_name] || f.field_name || '';
                                        return (
                                            <View key={f.id || fIdx} style={{ paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontWeight: 'bold' }}>{label}:</Text>
                                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2, alignItems: 'center' }}>
                                                    {f.old_value !== null && f.old_value !== undefined && (
                                                        <>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.danger, textDecorationLine: 'line-through' }}>{String(f.old_value)}</Text>
                                                            <Feather name="arrow-right" size={10} color={COLORS.text} />
                                                        </>
                                                    )}
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.success, fontWeight: 'bold' }}>{String(f.new_value)}</Text>
                                                </View>
                                            </View>
                                        );
                                    })}
                                    {actionNeeded && (
                                        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                                            <TouchableOpacity
                                                onPress={() => {
                                                    setSelectedAmendRequest(req);
                                                    setAmendAction('accepted');
                                                    setAmendRemarks('');
                                                    setAmendRespondModalVisible(true);
                                                }}
                                                style={{ flex: 1, backgroundColor: COLORS.success, paddingVertical: 8, borderRadius: 6, alignItems: 'center' }}
                                            >
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.white, fontWeight: '700' }}>Approve</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                onPress={() => {
                                                    setSelectedAmendRequest(req);
                                                    setAmendAction('rejected');
                                                    setAmendRemarks('');
                                                    setAmendRespondModalVisible(true);
                                                }}
                                                style={{ flex: 1, backgroundColor: COLORS.danger, paddingVertical: 8, borderRadius: 6, alignItems: 'center' }}
                                            >
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.white, fontWeight: '700' }}>Reject</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                </View>
                            );
                        })}
                    </View>
                ) : (
                    <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 15 }}>No amendment requests found.</Text>
                )}
            </View>
        );
    };

    const renderSettlementSection = () => {
        const settlements = contract.settlementRequests || contract.settlement_requests || [];
        return (
            <View style={styles.card}>
                <SectionHeader icon="shuffle" title={`Settlement Requests (${settlements.length})`} />
                {settlements.length > 0 ? (
                    <View style={{ marginTop: 10 }}>
                        {settlements.map((req, idx) => (
                            <View key={req.id || idx} style={styles.listItem}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text style={{ ...FONTS.fontBold, color: COLORS.title }}>Settlement ID: #{req.id}</Text>
                                    <StatusBadge status={req.status} />
                                </View>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Amount: ₹{parseFloat(req.amount || 0).toLocaleString('en-IN')}</Text>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Date: {formatDate(req.created_at)}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                ) : (
                    <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 15 }}>No settlement requests found for this contract.</Text>
                )}
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header titleLeft leftIcon={'back'} title={'Contract Details'} />

            {/* Tabs */}
            <FilterTabs tabs={tabs} activeTab={activeTab} onTabPress={setActiveTab} />

            <ScrollView
                contentContainerStyle={{ paddingBottom: 100, padding: 15 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            >

                {/* Top Summary Card - Always Visible */}
                <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: COLORS.primary }]}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                        <View style={{ flexShrink: 1, minWidth: 150 }}>
                            <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 4 }}>{contractData.id}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Feather name="calendar" size={12} color={COLORS.text} style={{ marginRight: 5 }} />
                                <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>Created: {contractData.createdDate}</Text>
                            </View>
                        </View>
                        <StatusBadge status={contractData.status} />
                    </View>
                </View>

                {/* Action Buttons ScrollView - Visible on Overview */}
                {(activeTab === 'Overview' || activeTab === 'All') && (
                    <View style={{ marginBottom: 15 }}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('SendNewInvoice', { contractId: contract.id, contractNumber: contract.contract_number })}
                                style={[styles.actionBtn, { backgroundColor: '#e6f9f6', borderColor: '#bbf7d0' }]}
                            >
                                <Feather name="file-text" size={14} color="#0ab39c" />
                                <Text style={[styles.actionBtnText, { color: '#0ab39c' }]}>Create Invoice</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => navigation.navigate('SendNewInvoice', { contractId: contract.id, contractNumber: contract.contract_number, invoiceType: 'Proforma Invoice' })}
                                style={[styles.actionBtn, { backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }]}
                            >
                                <Feather name="file" size={14} color="#2563eb" />
                                <Text style={[styles.actionBtnText, { color: '#2563eb' }]}>Create Proforma</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => navigation.navigate('AddLoading', { contractId: contract.id })}
                                style={[styles.actionBtn, { backgroundColor: '#eef0fb', borderColor: '#c7d2fe' }]}
                            >
                                <Feather name="upload" size={14} color="#556ee6" />
                                <Text style={[styles.actionBtnText, { color: '#556ee6' }]}>Add Loading</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => navigation.navigate('AddTransportRequest', { contractId: contract.id })}
                                style={[styles.actionBtn, { backgroundColor: '#fff3e0', borderColor: '#fed7aa' }]}
                            >
                                <Feather name="truck" size={14} color="#fd7e14" />
                                <Text style={[styles.actionBtnText, { color: '#fd7e14' }]}>Transport Req.</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => navigation.navigate('AmendContract', { contractId: contract.id })}
                                style={[styles.actionBtn, { backgroundColor: '#fdf6e3', borderColor: '#fef3c7' }]}
                            >
                                <Feather name="edit" size={14} color="#f1b44c" />
                                <Text style={[styles.actionBtnText, { color: '#f1b44c' }]}>Amend Contract</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => navigation.navigate('CancelContract', { contractId: contract.id })}
                                style={[styles.actionBtn, { backgroundColor: '#fff0f0', borderColor: '#fecaca' }]}
                            >
                                <Feather name="x-circle" size={14} color="#f46a6a" />
                                <Text style={[styles.actionBtnText, { color: '#f46a6a' }]}>Cancel Contract</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => navigation.navigate('RaiseSettlement', { contractId: contract.id })}
                                style={[styles.actionBtn, { backgroundColor: '#f8f9fa', borderColor: '#e5e7eb' }]}
                            >
                                <Feather name="shuffle" size={14} color="#74788d" />
                                <Text style={[styles.actionBtnText, { color: '#74788d' }]}>Settlement</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                )}

                {/* Basic Information */}
                {(activeTab === 'Overview' || activeTab === 'All') && (
                    <View style={styles.card}>
                        <SectionHeader icon="info" title="Basic Information" />
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                            <InfoRow label="Contract Number" value={contractData.basicInfo.contractNumber} icon="file-text" />
                            <InfoRow label="Transportation By" value={contractData.basicInfo.transportation} icon="truck" />
                            <InfoRow label="Incoterm" value={contractData.basicInfo.incoterm} icon="file" />
                            <InfoRow label="Entity" value={contractData.basicInfo.entity} icon="briefcase" />
                            <InfoRow label="Broker For" value={contractData.basicInfo.brokerFor} icon="users" />
                            <InfoRow label="Status" value={contractData.status} icon="check-circle" />
                            {contractData.basicInfo.createdAt && (
                                <InfoRow label="Created At" value={formatDate(contractData.basicInfo.createdAt)} icon="calendar" />
                            )}
                            {contractData.basicInfo.updatedAt && (
                                <InfoRow label="Updated At" value={formatDate(contractData.basicInfo.updatedAt)} icon="refresh-cw" />
                            )}
                        </View>
                    </View>
                )}

                {/* Parties Information */}
                {(activeTab === 'Parties' || activeTab === 'All') && (
                    <View style={styles.card}>
                        <SectionHeader icon="users" title="Parties Information" />

                        {/* Seller Section */}
                        <View style={{ backgroundColor: '#F0F9FF', padding: 12, borderRadius: 8, marginBottom: 15 }}>
                            <Text style={{ ...FONTS.font, fontWeight: '700', color: '#0070BA', marginBottom: 10 }}>Seller Details</Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Seller Name" value={contractData.parties.seller.name} fullWidth />
                                <InfoRow label="Representative" value={contractData.parties.seller.rep} fullWidth />
                                <InfoRow label="Broker" value={contractData.parties.seller.broker} fullWidth />
                                <InfoRow label="Broker Rep" value={contractData.parties.seller.brokerRep} fullWidth />
                                {contractData.parties.seller.brokerage && (
                                    <InfoRow label="Brokerage" value={contractData.parties.seller.brokerage} icon="dollar-sign" fullWidth />
                                )}
                            </View>
                        </View>

                        {/* Buyer Section */}
                        <View style={{ backgroundColor: '#F0F9FF', padding: 12, borderRadius: 8 }}>
                            <Text style={{ ...FONTS.font, fontWeight: '700', color: '#0070BA', marginBottom: 10 }}>Buyer Details</Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Buyer Name" value={contractData.parties.buyer.name} fullWidth />
                                <InfoRow label="Representative" value={contractData.parties.buyer.rep} fullWidth />
                                <InfoRow label="Broker" value={contractData.parties.buyer.broker} fullWidth />
                                <InfoRow label="Broker Rep" value={contractData.parties.buyer.brokerRep} fullWidth />
                                {contractData.parties.buyer.brokerage && (
                                    <InfoRow label="Brokerage" value={contractData.parties.buyer.brokerage} icon="dollar-sign" fullWidth />
                                )}
                            </View>
                        </View>
                    </View>
                )}

                {/* Delivery Information */}
                {(activeTab === 'Delivery' || activeTab === 'All') && (
                    <View style={styles.card}>
                        <SectionHeader icon="map-pin" title="Delivery Information" />
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                            <InfoRow label="Origin" value={contractData.delivery.origin} icon="map-pin" />
                            <InfoRow label="Destination" value={contractData.delivery.destination} icon="map-pin" />
                            <InfoRow label="Delivery Basis" value={contractData.delivery.deliveryBasis} icon="truck" />
                            <InfoRow label="Delivery Period" value={contractData.delivery.period} icon="calendar" fullWidth />
                            <InfoRow label="Final Quantity/Quality At" value={contractData.delivery.finalQuantity} icon="check-square" fullWidth />
                        </View>

                        {/* Payment terms nested inside Delivery tab */}
                        <View style={{ marginTop: 15, borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 15 }}>
                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, marginBottom: 12 }}>Payment & Terms</Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Payment Term" value={contractData.payment.term} fullWidth />
                                <InfoRow label="Free Time" value={contractData.payment.freeTime} icon="clock" />
                                <InfoRow label="Demurrage" value={contractData.payment.demurrage} icon="alert-circle" />
                            </View>
                        </View>
                    </View>
                )}

                {/* Other Terms */}
                {(activeTab === 'Overview' || activeTab === 'All') && (
                    <View style={styles.card}>
                        <SectionHeader icon="file-text" title="Other Terms" />
                        <Text style={{ ...FONTS.font, color: COLORS.text }}>{contractData.otherTerms}</Text>
                    </View>
                )}

                {/* Commodity Details */}
                {(activeTab === 'Commodity' || activeTab === 'All') && (
                    <View style={{ marginTop: 10 }}>
                        <SectionHeader icon="box" title="Commodity Details" count={contractData.commodities.length} />

                        {contractData.commodities.map((item, index) => (
                            <View key={index} style={[styles.card, { marginTop: 5, borderWidth: 1, borderColor: COLORS.primary }]}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                    <Text style={{ ...FONTS.h6, color: COLORS.title }}>Commodity #{index + 1}</Text>

                                    <View style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        backgroundColor: COLORS.white,
                                        paddingRight: 12,
                                        paddingLeft: 8,
                                        paddingVertical: 6,
                                        borderRadius: 30,
                                        borderWidth: 1,
                                        borderColor: '#eee',
                                        ...GlobalStyleSheet.shadow,
                                        elevation: 2
                                    }}>
                                        <View style={{
                                            width: 32,
                                            height: 32,
                                            borderRadius: 16,
                                            backgroundColor: '#E8F5E9',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            marginRight: 8
                                        }}>
                                            <Feather name="package" size={18} color="#4CAF50" />
                                        </View>
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }}>{item.name}</Text>
                                    </View>
                                </View>

                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                    <InfoRow label="Subcategory" value={item.subcategory} />
                                    <InfoRow label="Variety" value={item.variety} />
                                    <InfoRow label="Price" value={item.price} fullWidth />
                                    <InfoRow label="Quantity" value={item.quantity} />
                                    <InfoRow label="Tolerance" value={item.tolerance} />
                                </View>

                                {/* Rebate/Quality Section */}
                                <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#eee' }}>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 5 }}>Quality/Rebate Type</Text>
                                    <View style={{ backgroundColor: '#555', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, marginBottom: 10 }}>
                                        <Text style={{ ...FONTS.fontXs, color: '#fff' }}>{item.qualityType}</Text>
                                    </View>

                                    {item.scheduleName && (
                                        <View style={{ marginBottom: 10 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4 }}>Schedule Name</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.primary }}>{item.scheduleName}</Text>
                                        </View>
                                    )}

                                    {item.rebateDetails && item.rebateDetails.length > 0 ? (
                                        <View style={{ borderWidth: 1, borderColor: '#eee', borderRadius: 6, overflow: 'hidden' }}>
                                            <View style={{ flexDirection: 'row', backgroundColor: '#f9f9f9', padding: 8 }}>
                                                <Text style={{ flex: 1, ...FONTS.fontXs, fontWeight: 'bold' }}>Desc</Text>
                                                <Text style={{ flex: 1, ...FONTS.fontXs, fontWeight: 'bold' }}>Limit</Text>
                                                <Text style={{ flex: 1, ...FONTS.fontXs, fontWeight: 'bold' }}>Schedule</Text>
                                            </View>
                                            {item.rebateDetails.map((r, i) => (
                                                <View key={i} style={{ flexDirection: 'row', padding: 8, borderTopWidth: 1, borderTopColor: '#eee' }}>
                                                    <Text style={{ flex: 1, ...FONTS.fontXs }}>{r.description}</Text>
                                                    <Text style={{ flex: 1, ...FONTS.fontXs }}>{r.parameters_limit || r.limit}</Text>
                                                    <Text style={{ flex: 1, ...FONTS.fontXs }}>{r.rebate_schedule || r.schedule}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    ) : item.file ? (
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Feather name="file" size={14} color={COLORS.primary} />
                                            <Text style={{ ...FONTS.font, color: COLORS.primary, marginLeft: 5 }}>{item.file}</Text>
                                        </View>
                                    ) : null}
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                {/* Section Renditions */}
                {(activeTab === 'Invoices' || activeTab === 'All') && renderInvoicesSection()}
                {(activeTab === 'Transport' || activeTab === 'All') && renderTransportSection()}
                {(activeTab === 'Amend' || activeTab === 'All') && renderAmendSection()}
                {(activeTab === 'Cancel' || activeTab === 'All') && renderCancelSection()}
                {(activeTab === 'Settlement' || activeTab === 'All') && renderSettlementSection()}
                {(activeTab === 'Loading' || activeTab === 'All') && renderLoadingSection()}
                {(activeTab === 'Unloading' || activeTab === 'All') && renderUnloadingSection()}
                {(activeTab === 'Bilty' || activeTab === 'All') && renderBiltySection()}

            </ScrollView>

            {/* Cancel Request Acknowledge Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={cancelModalVisible}
                onRequestClose={() => setCancelModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={[styles.modalHeader, { backgroundColor: selectedCancelRequest?.action === 'accepted' ? COLORS.success : COLORS.danger }]}>
                            <Text style={styles.modalTitle}>{selectedCancelRequest?.action === 'accepted' ? 'Accept' : 'Reject'} Cancellation</Text>
                        </View>
                        <View style={styles.modalBody}>
                            <Text style={{ ...FONTS.font, color: COLORS.title, marginBottom: 12 }}>
                                {selectedCancelRequest?.action === 'accepted'
                                    ? 'Are you sure you want to accept this contract cancellation request?'
                                    : 'Please provide a reason for rejecting this cancellation request:'
                                }
                            </Text>
                            <TextInput
                                style={styles.textInput}
                                placeholder="Enter remarks..."
                                value={cancelRemarks}
                                onChangeText={setCancelRemarks}
                                multiline={true}
                                numberOfLines={3}
                            />
                        </View>
                        <View style={styles.modalFooter}>
                            <TouchableOpacity
                                disabled={cancelActionLoading}
                                onPress={() => setCancelModalVisible(false)}
                                style={[styles.modalBtn, { backgroundColor: COLORS.light }]}
                            >
                                <Text style={{ ...FONTS.font, color: COLORS.text, fontWeight: '600' }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                disabled={cancelActionLoading}
                                onPress={handleCancelRequestSubmit}
                                style={[styles.modalBtn, { backgroundColor: selectedCancelRequest?.action === 'accepted' ? COLORS.success : COLORS.danger }]}
                            >
                                {cancelActionLoading ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <Text style={{ ...FONTS.font, color: COLORS.white, fontWeight: '700' }}>Confirm</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Amend Request Respond Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={amendRespondModalVisible}
                onRequestClose={() => setAmendRespondModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={[styles.modalHeader, { backgroundColor: amendAction === 'accepted' ? COLORS.success : COLORS.danger }]}>
                            <Text style={styles.modalTitle}>{amendAction === 'accepted' ? 'Approve' : 'Reject'} Amendment</Text>
                        </View>
                        <View style={styles.modalBody}>
                            <Text style={{ ...FONTS.font, color: COLORS.title, marginBottom: 12 }}>
                                {amendAction === 'accepted'
                                    ? 'Are you sure you want to approve this amendment request?'
                                    : 'Please enter a reason for rejecting this amendment request:'
                                }
                            </Text>
                            <TextInput
                                style={styles.textInput}
                                placeholder="Enter remarks..."
                                value={amendRemarks}
                                onChangeText={setAmendRemarks}
                                multiline={true}
                                numberOfLines={3}
                            />
                        </View>
                        <View style={styles.modalFooter}>
                            <TouchableOpacity
                                disabled={amendActionLoading}
                                onPress={() => setAmendRespondModalVisible(false)}
                                style={[styles.modalBtn, { backgroundColor: COLORS.light }]}
                            >
                                <Text style={{ ...FONTS.font, color: COLORS.text, fontWeight: '600' }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                disabled={amendActionLoading}
                                onPress={handleAmendRequestSubmit}
                                style={[styles.modalBtn, { backgroundColor: amendAction === 'accepted' ? COLORS.success : COLORS.danger }]}
                            >
                                {amendActionLoading ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <Text style={{ ...FONTS.font, color: COLORS.white, fontWeight: '700' }}>Submit</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 14,
        padding: 18,
        marginBottom: 15,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 5.46,
        elevation: 9,
    },

    listItem: {
        backgroundColor: COLORS.white,
        borderRadius: 8,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#f0f0f0',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
    },
    actionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        gap: 6,
    },
    actionBtnText: {
        ...FONTS.fontXs,
        fontWeight: 'bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        maxWidth: 350,
        backgroundColor: COLORS.white,
        borderRadius: 14,
        overflow: 'hidden',
        elevation: 10,
    },
    modalHeader: {
        padding: 15,
        alignItems: 'center',
    },
    modalTitle: {
        ...FONTS.h6,
        color: COLORS.white,
        fontWeight: '700',
    },
    modalBody: {
        padding: 15,
    },
    modalFooter: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
        padding: 10,
        justifyContent: 'flex-end',
        gap: 10,
    },
    modalBtn: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 80,
    },
    textInput: {
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 8,
        padding: 10,
        fontSize: 14,
        color: COLORS.title,
        height: 70,
        textAlignVertical: 'top',
        backgroundColor: '#f9f9f9',
    },
});

export default ContractDetails;
