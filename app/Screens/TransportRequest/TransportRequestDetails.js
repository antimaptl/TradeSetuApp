import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import axiosInstance from '../../services/api/axiosInstance';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import CustomAlert from '../../components/Modal/CustomAlert';

const TransportRequestDetails = ({ route, navigation }) => {
    const { requestId } = route.params || {};
    const [activeTab, setActiveTab] = useState('Overview');

    // API Data states
    const [isLoading, setIsLoading] = useState(true);
    const [detailsData, setDetailsData] = useState(null);
    const [proposalsData, setProposalsData] = useState([]);
    const [nominationData, setNominationData] = useState(null);
    const [biltiesData, setBiltiesData] = useState([]);

    // Action Modal States
    const [actionModalVisible, setActionModalVisible] = useState(false);
    const [actionType, setActionType] = useState(''); // 'accept', 'counter', 'reject'
    const [selectedProposal, setSelectedProposal] = useState(null);
    const [actionNotes, setActionNotes] = useState('');
    
    const flatProposals = useMemo(() => {
        if (!proposalsData || !Array.isArray(proposalsData)) return [];
        if (proposalsData[0] && proposalsData[0].proposals) {
            return proposalsData.flatMap(group =>
                (group.proposals || []).map(p => ({ ...p, transporter: group.transporter }))
            );
        }
        return proposalsData;
    }, [proposalsData]);

    const [counterRate, setCounterRate] = useState('');
    const [counterAdvance, setCounterAdvance] = useState('');
    const [counterPaymentTerms, setCounterPaymentTerms] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [customAlert, setCustomAlert] = useState({ visible: false, title: '', message: '', type: 'info' });

    const showCustomAlert = (title, message, type = 'info') => {
        setCustomAlert({ visible: true, title, message, type });
    };

    const hideCustomAlert = () => {
        setCustomAlert(prev => ({ ...prev, visible: false }));
    };

    const tabs = [
        { name: 'Overview', icon: 'grid' },
        { name: 'Route & Schedule', icon: 'map' },
        { name: 'Commodity Details', icon: 'box' },
        { name: 'Transporters', icon: 'truck' },
        { name: 'Proposals', icon: 'file-text' },
        { name: 'Truck Nomination', icon: 'clipboard' },
        { name: 'Bilty', icon: 'file' },
        { name: 'Timeline', icon: 'clock' },
    ];

    const SectionHeader = ({ icon, title }) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 18, marginTop: 5, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F0F5FA' }}>
            <View style={{ backgroundColor: 'rgba(85,110,230,0.1)', padding: 8, borderRadius: 8, marginRight: 12 }}>
                <Feather name={icon} size={18} color={COLORS.primary} />
            </View>
            <Text style={{ ...FONTS.h5, color: COLORS.primary, fontWeight: '700' }}>{title}</Text>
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

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        try {
            const d = new Date(dateStr);
            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const year = d.getFullYear();
            return `${day}-${month}-${year}`;
        } catch (e) {
            return dateStr;
        }
    };

    const getStatusStyles = (status = '') => {
        const s = status.toUpperCase();
        switch (s) {
            case 'PENDING':
                return {
                    bg: '#FFF7E6',
                    border: '#FFEDB8',
                    text: '#FFB020'
                };
            case 'TRUCK_NOMINATED':
                return {
                    bg: '#E6F4EA',
                    border: '#bbf7d0',
                    text: '#137333'
                };
            case 'COMPLETED':
                return {
                    bg: '#dcfce7',
                    border: '#bbf7d0',
                    text: '#166534'
                };
            case 'CANCELLED':
                return {
                    bg: '#fee2e2',
                    border: '#fecaca',
                    text: '#991b1b'
                };
            default:
                return {
                    bg: '#f3f4f6',
                    border: '#e5e7eb',
                    text: '#374151'
                };
        }
    };

    const loadAllDetails = async () => {
        setIsLoading(true);
        try {
            // 1. Fetch Basic Request Details
            const detailsRes = await axiosInstance.get(`/transport/request/${requestId}`);
            console.log('--- API 1: Transport Request Details Response ---', JSON.stringify(detailsRes.data, null, 2));
            const reqDetails = detailsRes.data?.data?.data || detailsRes.data?.data || detailsRes.data || {};
            setDetailsData(reqDetails);

            // 2. Fetch Proposals (handle error gracefully)
            try {
                const propRes = await axiosInstance.get(`/transport/request/${requestId}/proposals`);
                console.log('--- API 3: Proposals Details Response ---', JSON.stringify(propRes.data, null, 2));
                const proposals = propRes.data?.data?.data?.proposals || propRes.data?.data?.proposals || propRes.data?.proposals || [];
                setProposalsData(proposals);
            } catch (e) {
                console.log('Proposals fetch error:', e);
                setProposalsData([]);
            }

            // 3. Fetch Truck Nomination (handle error gracefully)
            try {
                const nomRes = await axiosInstance.get(`/transport/request/${requestId}/nomination`);
                console.log('--- API 2: Truck Nomination Response ---', JSON.stringify(nomRes.data, null, 2));
                const nomination = nomRes.data?.data?.data || nomRes.data?.data || nomRes.data || null;
                setNominationData(nomination);
            } catch (e) {
                console.log('Nomination fetch error (normal if 404):', e);
                setNominationData(null);
            }

            // 4. Fetch Bilties using contract_id (handle error gracefully)
            const contractId = reqDetails?.contract_id;
            if (contractId) {
                try {
                    const biltyRes = await axiosInstance.get(`/bilty-proxy/view-by-contract/${contractId}`);
                    console.log('--- API 4: Bilties Response ---', JSON.stringify(biltyRes.data, null, 2));
                    const bilties = biltyRes.data?.data?.data || biltyRes.data?.data || [];
                    setBiltiesData(Array.isArray(bilties) ? bilties : []);
                } catch (e) {
                    console.log('Bilties fetch error:', e);
                    setBiltiesData([]);
                }
            } else {
                setBiltiesData([]);
            }

        } catch (err) {
            console.log('Primary details fetch error:', err);
            showCustomAlert('Error', 'Failed to load transport request details.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            if (requestId) {
                loadAllDetails();
            }
        }, [requestId])
    );

    const handleActionProposal = (prop, type) => {
        setSelectedProposal(prop);
        setActionType(type); // 'accept', 'counter', 'reject'
        setActionNotes('');
        setCounterRate(prop?.transport_rate ? prop.transport_rate.toString() : '');
        setCounterAdvance(prop?.advance_percentage ? prop.advance_percentage.toString() : '');
        setCounterPaymentTerms(prop?.payment_terms || '');
        setActionModalVisible(true);
    };

    const submitProposalAction = async () => {
        if (!selectedProposal) return;
        setActionLoading(true);
        try {
            let endpoint = '';
            let payload = {};
            
            if (actionType === 'accept') {
                endpoint = `/transport/proposal/${selectedProposal.id}/accept`;
                payload = { acceptance_notes: actionNotes };
            } else if (actionType === 'counter') {
                if (!counterRate || !counterAdvance) {
                    showCustomAlert('Validation', 'Please enter a counter rate and advance percentage.', 'warning');
                    setActionLoading(false);
                    return;
                }
                const qty = parseFloat(detailsData?.total_quantity || 0);
                const cTotalCost = parseFloat(counterRate) * qty;
                const cAdvAmt = cTotalCost * (parseFloat(counterAdvance) / 100);

                endpoint = `/transport/proposal/${selectedProposal.id}/counter`;
                payload = { 
                    original_proposal_id: selectedProposal.id,
                    transport_rate: parseFloat(counterRate),
                    rate_unit: selectedProposal.rate_unit || detailsData?.quantity_unit || 'unit',
                    advance_percentage: parseFloat(counterAdvance),
                    advance_amount: parseFloat(cAdvAmt.toFixed(2)),
                    total_freight_cost: parseFloat(cTotalCost.toFixed(2)),
                    payment_terms: counterPaymentTerms || 'N/A',
                    counter_proposal_reason: actionNotes
                };
            } else if (actionType === 'reject') {
                endpoint = `/transport-request/${requestId}/proposal/${selectedProposal.id}/reject`;
                payload = { rejection_notes: actionNotes };
            }

            const response = await axiosInstance.post(endpoint, payload);
            if (response.data) {
                showCustomAlert('Success', `Proposal ${actionType}ed successfully!`, 'success');
                setActionModalVisible(false);
                loadAllDetails(); // refresh
            }
        } catch (error) {
            console.log('Action error:', error);
            showCustomAlert('Error', error.response?.data?.message || `Failed to ${actionType} proposal`, 'error');
        } finally {
            setActionLoading(false);
        }
    };

    // Extract dynamic commodities
    let commoditiesList = [];
    try {
        commoditiesList = typeof detailsData?.commodity_details === 'string'
            ? JSON.parse(detailsData.commodity_details)
            : (detailsData?.commodity_details || []);
    } catch (e) {
        commoditiesList = [];
    }

    const displayId = detailsData?.request_number || `TR-${requestId}`;
    const createdDate = formatDate(detailsData?.created_at);
    const status = detailsData?.status || 'PENDING';
    const statusStyle = getStatusStyles(status);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header titleLeft leftIcon={'back'} title={'Transport Request Details'} />

            {/* Tabs Selector */}
            <View style={{ paddingVertical: 10, backgroundColor: COLORS.white }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15, gap: 10 }}>
                    {tabs.map((tab, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={() => setActiveTab(tab.name)}
                            style={[
                                styles.tabItem,
                                activeTab === tab.name && styles.tabItemActive
                            ]}
                        >
                            <Feather name={tab.icon} size={16} color={activeTab === tab.name ? COLORS.white : COLORS.text} style={{ marginRight: 6 }} />
                            <Text style={{
                                ...FONTS.font,
                                fontWeight: '700',
                                color: activeTab === tab.name ? COLORS.white : COLORS.text
                            }}>{tab.name}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Loading details...</Text>
                </View>
            ) : (
                <ScrollView contentContainerStyle={{ paddingBottom: 100, padding: 15 }}>

                    {/* Top Summary Card - Always Visible */}
                    <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: statusStyle.text }]}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <View style={{ flex: 1, marginRight: 12 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 4 }}>{displayId}</Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                                    <Feather name="calendar" size={12} color={COLORS.text} style={{ marginRight: 5 }} />
                                    <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>Created: {createdDate} | Cont: {detailsData?.contract_number || 'N/A'}</Text>
                                </View>
                            </View>
                            <View style={{
                                backgroundColor: statusStyle.bg,
                                paddingHorizontal: 14,
                                paddingVertical: 6,
                                borderRadius: 20,
                                borderWidth: 1,
                                borderColor: statusStyle.border
                            }}>
                                <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: statusStyle.text, textTransform: 'uppercase' }}>
                                    {status.replace('_', ' ')}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Tab Contents */}

                    {/* 1. Overview Tab */}
                    {(activeTab === 'Overview') && (
                        <View style={styles.card}>
                            <SectionHeader icon="info" title="Basic Information" />
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Related Contract" value={detailsData?.contract_number} icon="file-text" fullWidth />
                                <InfoRow label="Origin" value={detailsData?.origin} icon="map-pin" fullWidth />
                                <InfoRow label="Destination" value={detailsData?.destination} icon="map-pin" fullWidth />
                                <InfoRow label="Loading Date" value={formatDate(detailsData?.loading_date)} icon="calendar" />
                                <InfoRow label="Freight Payable By" value={detailsData?.freight_payable_by} icon="credit-card" />
                                <InfoRow label="Notes" value={detailsData?.notes || 'No notes added'} icon="file-text" fullWidth />
                            </View>
                        </View>
                    )}

                    {/* 2. Route & Schedule Tab */}
                    {(activeTab === 'Route & Schedule') && (
                        <View style={styles.card}>
                            <SectionHeader icon="map" title="Route Information" />
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Origin Location" value={detailsData?.origin} icon="map-pin" fullWidth />
                                <InfoRow label="Destination Location" value={detailsData?.destination} icon="map-pin" fullWidth />
                                <InfoRow label="Loading Date" value={formatDate(detailsData?.loading_date)} icon="calendar" />
                            </View>
                        </View>
                    )}

                    {/* 3. Commodity Details Tab */}
                    {(activeTab === 'Commodity Details') && (
                        <View style={styles.card}>
                            <SectionHeader icon="box" title="Commodity Details" />
                            <View style={{ borderWidth: 1, borderColor: '#EEEEEE', borderRadius: 8, overflow: 'hidden', backgroundColor: COLORS.white }}>
                                {/* Table Header */}
                                <View style={{ flexDirection: 'row', backgroundColor: '#F8F9FA', padding: 12, borderBottomWidth: 1, borderBottomColor: '#EEEEEE' }}>
                                    <Text style={{ flex: 1, ...FONTS.font, fontWeight: '700', color: COLORS.title }}>Commodity</Text>
                                    <Text style={{ flex: 1, ...FONTS.font, fontWeight: '700', color: COLORS.title }}>Quantity</Text>
                                    <Text style={{ flex: 0.5, ...FONTS.font, fontWeight: '700', color: COLORS.title }}>Unit</Text>
                                </View>
                                {/* Table Body */}
                                {commoditiesList.length > 0 ? (
                                    commoditiesList.map((item, index) => (
                                        <View key={index} style={{ flexDirection: 'row', padding: 12, borderBottomWidth: index < commoditiesList.length - 1 ? 1 : 0, borderBottomColor: '#EEEEEE' }}>
                                            <Text style={{ flex: 1, ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{item.commodity_name || 'N/A'}</Text>
                                            <Text style={{ flex: 1, ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{item.quantity}</Text>
                                            <Text style={{ flex: 0.5, ...FONTS.font, color: COLORS.title }}>{item.quantity_unit}</Text>
                                        </View>
                                    ))
                                ) : (
                                    <View style={{ flexDirection: 'row', padding: 12 }}>
                                        <Text style={{ flex: 1, ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>Total</Text>
                                        <Text style={{ flex: 1, ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{detailsData?.total_quantity || '0'}</Text>
                                        <Text style={{ flex: 0.5, ...FONTS.font, color: COLORS.title }}>{detailsData?.quantity_unit || 'Quintal'}</Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    )}

                    {/* 4. Transporters Tab */}
                    {(activeTab === 'Transporters') && (
                        <View>
                            <SectionHeader icon="truck" title="Invited Transporters" />
                            {(!detailsData?.transporters || detailsData.transporters.length === 0) ? (
                                <View style={{ padding: 30, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 12 }}>
                                    <Feather name="info" size={40} color={COLORS.text} style={{ opacity: 0.5 }} />
                                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>No transporters invited</Text>
                                </View>
                            ) : (
                                detailsData.transporters.map((tr, index) => (
                                    <View key={index} style={[styles.card, { padding: 15, marginBottom: 10 }]}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 15 }}>
                                                {tr.company_name || tr.name || 'Transporter'}
                                            </Text>
                                            <View style={{
                                                paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
                                                backgroundColor: tr.status === 'accepted' ? '#E6F7ED' : '#FFF7E6',
                                                borderWidth: 1,
                                                borderColor: tr.status === 'accepted' ? '#bbf7d0' : '#FFEDB8'
                                            }}>
                                                <Text style={{ ...FONTS.fontXs, color: tr.status === 'accepted' ? '#137333' : '#FFB020', fontWeight: '700', textTransform: 'capitalize' }}>
                                                    {tr.status}
                                                </Text>
                                            </View>
                                        </View>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Company Code: {tr.company_code || 'N/A'}</Text>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginTop: 4 }}>Invited At: {formatDate(tr.invited_at)}</Text>
                                    </View>
                                ))
                            )}
                        </View>
                    )}

                    {/* 5. Proposals Tab */}
                    {(activeTab === 'Proposals') && (
                        <View>
                            <SectionHeader icon="file-text" title="Received Proposals" />
                            {(!proposalsData || proposalsData.length === 0) ? (
                                <View style={{ padding: 35, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 12 }}>
                                    <Feather name="info" size={40} color={COLORS.text} style={{ opacity: 0.5 }} />
                                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>No proposals received yet</Text>
                                </View>
                            ) : (
                                <View>
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 15 }}>
                                        <View style={{ backgroundColor: '#eef0fb', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: '#556ee630' }}>
                                            <Text style={{ ...FONTS.fontXs, color: '#556ee6', fontWeight: '700' }}>{flatProposals.length} Total</Text>
                                        </View>
                                        <View style={{ backgroundColor: '#e6f9f6', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: '#0ab39c30' }}>
                                            <Text style={{ ...FONTS.fontXs, color: '#0ab39c', fontWeight: '700' }}>{flatProposals.filter(p => p.status === 'submitted').length} Pending</Text>
                                        </View>
                                    </View>
                                    
                                    {flatProposals.map((actualProp, index) => {
                                        const transporterInfo = actualProp.transporter || actualProp;

                                        const rate = parseFloat(actualProp.transport_rate || actualProp.freight_rate || 0);
                                        const qty = parseFloat(detailsData?.total_quantity || 0);
                                        const totalCost = parseFloat(actualProp.total_freight_cost || (rate * qty));
                                        const advancePct = parseFloat(actualProp.advance_percentage || 0);
                                        const advanceAmt = parseFloat(actualProp.advance_amount || (totalCost * advancePct / 100));
                                        const statusStr = actualProp.status || 'submitted';
                                        const sc = getStatusStyles(statusStr);

                                        return (
                                            <View key={actualProp.id || index} style={[styles.card, { padding: 15, marginBottom: 15 }]}>
                                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
                                                    <View style={{ flex: 1 }}>
                                                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 15 }}>
                                                            {transporterInfo?.company_name || transporterInfo?.transporter_name || 'Transporter'}
                                                        </Text>
                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginTop: 2 }}>{transporterInfo?.company_code || transporterInfo?.transporter_code || ''}</Text>
                                                    </View>
                                                    <View style={{ backgroundColor: sc.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: sc.border }}>
                                                        <Text style={{ ...FONTS.fontXs, color: sc.text, fontWeight: '700', textTransform: 'capitalize' }}>
                                                            {statusStr}
                                                        </Text>
                                                    </View>
                                                </View>

                                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                                    <View style={{ width: '48%', marginBottom: 10 }}>
                                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                                                            <Feather name="tag" size={12} color={COLORS.primary} style={{ marginRight: 4, opacity: 0.8 }} />
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, textTransform: 'uppercase', fontWeight: '600' }}>Rate</Text>
                                                        </View>
                                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }}>₹{rate.toLocaleString('en-IN')} <Text style={{fontSize: 10, color: COLORS.text, fontWeight: 'normal'}}>/ {actualProp.rate_unit || 'Quintal'}</Text></Text>
                                                    </View>

                                                    <View style={{ width: '48%', marginBottom: 10 }}>
                                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                                                            <Feather name="dollar-sign" size={12} color={COLORS.primary} style={{ marginRight: 4, opacity: 0.8 }} />
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, textTransform: 'uppercase', fontWeight: '600' }}>Total Cost</Text>
                                                        </View>
                                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }}>₹{totalCost.toLocaleString('en-IN')}</Text>
                                                    </View>

                                                    <View style={{ width: '100%' }}>
                                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                                                            <Feather name="percent" size={12} color={COLORS.primary} style={{ marginRight: 4, opacity: 0.8 }} />
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, textTransform: 'uppercase', fontWeight: '600' }}>Advance</Text>
                                                        </View>
                                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }}>{advancePct.toFixed(1)}% <Text style={{fontSize: 12, color: COLORS.text, fontWeight: 'normal'}}>(₹{advanceAmt.toLocaleString('en-IN')})</Text></Text>
                                                    </View>
                                                </View>

                                                {(statusStr?.toLowerCase() === 'submitted') && (
                                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F0F0F0' }}>
                                                        <TouchableOpacity 
                                                            style={{ flex: 1, backgroundColor: '#0ab39c', paddingVertical: 8, borderRadius: 6, alignItems: 'center', marginRight: 8 }}
                                                            onPress={() => handleActionProposal(actualProp, 'accept')}
                                                        >
                                                            <Text style={{ ...FONTS.fontXs, color: '#fff', fontWeight: '700' }}><Feather name="check" size={12}/> Accept</Text>
                                                        </TouchableOpacity>
                                                        <TouchableOpacity 
                                                            style={{ flex: 1, backgroundColor: '#556ee6', paddingVertical: 8, borderRadius: 6, alignItems: 'center', marginRight: 8 }}
                                                            onPress={() => handleActionProposal(actualProp, 'counter')}
                                                        >
                                                            <Text style={{ ...FONTS.fontXs, color: '#fff', fontWeight: '700' }}><Feather name="refresh-cw" size={12}/> Counter</Text>
                                                        </TouchableOpacity>
                                                        <TouchableOpacity 
                                                            style={{ flex: 1, backgroundColor: '#f46a6a', paddingVertical: 8, borderRadius: 6, alignItems: 'center' }}
                                                            onPress={() => handleActionProposal(actualProp, 'reject')}
                                                        >
                                                            <Text style={{ ...FONTS.fontXs, color: '#fff', fontWeight: '700' }}><Feather name="x" size={12}/> Reject</Text>
                                                        </TouchableOpacity>
                                                    </View>
                                                )}
                                            </View>
                                        );
                                    })}
                                </View>
                            )}
                        </View>
                    )}

                    {/* 6. Truck Nomination Tab */}
                    {(activeTab === 'Truck Nomination') && (() => {
                        const payload = nominationData;
                        const nominationsList = Array.isArray(payload?.nominations)
                            ? payload.nominations
                            : Array.isArray(payload)
                            ? payload
                            : payload?.nomination
                                ? [payload.nomination]
                                : payload && (payload.id || payload.truck_number)
                                ? [payload]
                                : [];

                        return (
                            <View>
                                <SectionHeader icon="clipboard" title="Nominated Truck Details" />
                                {!nominationsList.length ? (
                                    <View style={{ padding: 35, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 12 }}>
                                        <Feather name="info" size={40} color={COLORS.text} style={{ opacity: 0.5 }} />
                                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, marginTop: 15 }}>No Truck Nominated Yet</Text>
                                        <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 8 }}>
                                            Once a transporter accepts the request and nominates a truck, the details will appear here.
                                        </Text>
                                    </View>
                                ) : (
                                    nominationsList.map((item, index) => {
                                        const truckNo = item.truck_number || item.truck?.truckNumber;
                                        const driverName = item.driver_name || item.driver?.name;
                                        const driverPhone = item.driver_phone || item.driver?.mobile;
                                        const capacity = item.loading_capacity || item.truck_capacity;
                                        const statusStr = item.status || 'Nominated';
                                        const sc = getStatusStyles(statusStr);
                                        const nominatedAt = item.nominated_at || item.created_at || item.createdAt;

                                        return (
                                            <View key={item.id || index} style={[styles.card, { padding: 15, marginBottom: 15 }]}>
                                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
                                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                        <Feather name="truck" size={18} color="#0ab39c" style={{ marginRight: 8 }} />
                                                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 15 }}>{truckNo || 'N/A'}</Text>
                                                    </View>
                                                    <View style={{ backgroundColor: sc.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: sc.border }}>
                                                        <Text style={{ ...FONTS.fontXs, color: sc.text, fontWeight: '700', textTransform: 'capitalize' }}>
                                                            {statusStr}
                                                        </Text>
                                                    </View>
                                                </View>

                                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                                    <InfoRow icon="briefcase" label="Transporter" value={item.truck?.company?.company_name || item.transporter?.company_name} />
                                                    <InfoRow icon="hash" label="Company Code" value={item.truck?.company?.company_code || item.transporter?.company_code} />
                                                    <InfoRow icon="user" label="Driver Name" value={driverName} />
                                                    <InfoRow icon="phone" label="Driver Phone" value={driverPhone} />
                                                    <InfoRow icon="file" label="License No." value={item.driver?.drivingLicenseNumber || item.driver_license_no} />
                                                    <InfoRow icon="shield" label="Chassis No." value={item.truck?.chasisNumber} />
                                                    <InfoRow icon="settings" label="Engine No." value={item.truck?.engineNumber} />
                                                    <InfoRow icon="box" label="Capacity" value={capacity} />
                                                    <InfoRow icon="file-text" label="Proposal" value={item.proposal?.proposal_number} />
                                                    <InfoRow icon="calendar" label="Nominated At" value={formatDate(nominatedAt)} />
                                                </View>

                                                {item.proposal && (
                                                    <View style={{ marginTop: 10, backgroundColor: '#FFFDF0', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#f1b44c30' }}>
                                                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                                            <InfoRow icon="dollar-sign" label="Transport Rate" value={item.proposal.transport_rate ? `₹${parseFloat(item.proposal.transport_rate).toLocaleString('en-IN')}` : null} />
                                                            <InfoRow icon="file-text" label="Total Freight" value={item.proposal.total_freight_cost ? `₹${parseFloat(item.proposal.total_freight_cost).toLocaleString('en-IN')}` : null} />
                                                            <InfoRow icon="check-circle" label="Proposal Status" value={item.proposal.status} />
                                                        </View>
                                                    </View>
                                                )}

                                                {item.nominator && (
                                                    <View style={{ marginTop: 10, backgroundColor: '#F8F9FF', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#556ee620' }}>
                                                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                                            <InfoRow icon="user-check" label="Nominated By" value={item.nominator.name} />
                                                            <InfoRow icon="mail" label="Nominator Email" value={item.nominator.email} />
                                                        </View>
                                                    </View>
                                                )}
                                            </View>
                                        );
                                    })
                                )}
                            </View>
                        );
                    })()}

                    {/* 7. Bilty Tab */}
                    {(activeTab === 'Bilty') && (
                        <View>
                            <SectionHeader icon="file" title="Transport Bilties" />
                            {(!biltiesData || biltiesData.length === 0) ? (
                                <View style={{ padding: 35, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 12 }}>
                                    <Feather name="info" size={40} color={COLORS.text} style={{ opacity: 0.5 }} />
                                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>No Bilties created for this contract</Text>
                                </View>
                            ) : (
                                biltiesData.map((bilty, index) => (
                                    <View key={bilty.id || index} style={[styles.card, { padding: 18, marginBottom: 12 }]}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                            <View>
                                                <Text style={{ ...FONTS.fontBold, color: COLORS.primary, fontSize: 16 }}>{bilty.bilty_number}</Text>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginTop: 2 }}>Date: {formatDate(bilty.bilty_date)}</Text>
                                            </View>
                                            <View style={{
                                                backgroundColor: bilty.transporter_approved ? '#E6F7ED' : '#FFF7E6',
                                                paddingHorizontal: 12,
                                                paddingVertical: 5,
                                                borderRadius: 20,
                                                borderWidth: 1,
                                                borderColor: bilty.transporter_approved ? '#bbf7d0' : '#FFEDB8'
                                            }}>
                                                <Text style={{ ...FONTS.fontXs, color: bilty.transporter_approved ? '#137333' : '#FFB020', fontWeight: '700' }}>
                                                    {bilty.transporter_approved ? 'Approved' : 'Pending'}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginVertical: 8 }} />

                                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 4 }}>
                                            <InfoRow label="Transporter" value={bilty.transporter_name} />
                                            <InfoRow label="Truck No" value={bilty.truck_number || 'N/A'} />
                                            <InfoRow label="Driver" value={bilty.driver_name || 'N/A'} />
                                            <InfoRow label="Total Freight" value={`₹${bilty.total_freight || '0.00'}`} />
                                        </View>
                                    </View>
                                ))
                            )}
                        </View>
                    )}
                    {/* 8. Timeline Tab */}
                    {(activeTab === 'Timeline') && (
                        <View style={styles.card}>
                            <SectionHeader icon="clock" title="Activity Timeline" />
                            {(() => {
                                const TIMELINE_STEPS = [
                                    { key: null, label: "Request Created", icon: "plus-circle", color: "#556ee6", always: true },
                                    { key: "pending", label: "Sent to Transporters", icon: "send", color: "#0ab39c" },
                                    { key: "proposal_received", label: "Proposals Received", icon: "file-text", color: "#f1b44c" },
                                    { key: "negotiating", label: "Negotiating", icon: "message-square", color: "#fd7e14" },
                                    { key: "accepted", label: "Proposal Accepted", icon: "check-circle", color: "#0ab39c" },
                                    { key: "completed", label: "Completed", icon: "check", color: "#2c3e50" },
                                    { key: "cancelled", label: "Cancelled", icon: "x-circle", color: "#f46a6a" },
                                ];
                                const STATUS_ORDER = ["draft", "pending", "proposal_received", "negotiating", "accepted", "completed"];
                                const currentStatus = detailsData?.status?.toLowerCase() || 'pending';
                                const currentIdx = STATUS_ORDER.indexOf(currentStatus);

                                return (
                                    <View style={{ position: "relative", paddingLeft: 10, marginTop: 10 }}>
                                        {/* Vertical line */}
                                        <View style={{ position: "absolute", left: 24, top: 0, bottom: 0, width: 2, backgroundColor: "#e9ecef" }} />

                                        {TIMELINE_STEPS.map((step, i) => {
                                            const isCancelled = currentStatus === "cancelled" && step.key === "cancelled";
                                            const isCompleted = step.always || STATUS_ORDER.indexOf(step.key) <= currentIdx || isCancelled;

                                            if (!isCompleted && !step.always) {
                                                if (step.key === "cancelled" && currentStatus !== "cancelled") return null;
                                                if (!isCancelled && step.key && STATUS_ORDER.indexOf(step.key) > currentIdx) return null;
                                            }

                                            return (
                                                <View key={i} style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 20, position: "relative" }}>
                                                    {/* Dot */}
                                                    <View style={{
                                                        width: 30, height: 30, borderRadius: 15,
                                                        backgroundColor: isCompleted ? (step.color + "20") : "#f3f4f8",
                                                        borderWidth: 2, borderColor: isCompleted ? step.color : "#e9ecef",
                                                        alignItems: "center", justifyContent: "center", zIndex: 1
                                                    }}>
                                                        <Feather name={step.icon} size={14} color={isCompleted ? step.color : "#d1d5db"} />
                                                    </View>

                                                    {/* Content */}
                                                    <View style={{ flex: 1, marginLeft: 15, backgroundColor: "#fff", borderWidth: 1, borderColor: "#e9ecef", borderRadius: 8, padding: 12 }}>
                                                        <Text style={{ ...FONTS.font, fontWeight: "600", color: isCompleted ? "#374151" : "#9ca3af" }}>{step.label}</Text>

                                                        {step.always && detailsData?.created_at && (
                                                            <Text style={{ ...FONTS.fontXs, color: "#9ca3af", marginTop: 4 }}>{formatDate(detailsData.created_at)}</Text>
                                                        )}
                                                        {step.key === "pending" && currentStatus !== "draft" && (
                                                            <Text style={{ ...FONTS.fontXs, color: "#9ca3af", marginTop: 4 }}>
                                                                Sent to {detailsData?.transporters_invited || detailsData?.transporter_count || 0} transporter(s)
                                                            </Text>
                                                        )}
                                                        {step.key === "proposal_received" && (detailsData?.proposals_received || detailsData?.proposal_count) > 0 && (
                                                            <Text style={{ ...FONTS.fontXs, color: "#9ca3af", marginTop: 4 }}>
                                                                {detailsData?.proposals_received || detailsData?.proposal_count} proposal(s) received
                                                            </Text>
                                                        )}
                                                        {step.key === "cancelled" && detailsData?.cancellation_reason && (
                                                            <Text style={{ ...FONTS.fontXs, color: "#f46a6a", marginTop: 4 }}>
                                                                Reason: {detailsData.cancellation_reason}
                                                            </Text>
                                                        )}
                                                    </View>
                                                </View>
                                            );
                                        })}
                                    </View>
                                );
                            })()}
                        </View>
                    )}
                </ScrollView>
            )}
            {/* Action Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={actionModalVisible}
                onRequestClose={() => setActionModalVisible(false)}
            >
                <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.6)', padding: 15 }}>
                    <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 20, maxHeight: '95%' }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <Text style={{ ...FONTS.h5, color: COLORS.title, textTransform: 'capitalize' }}>
                                {actionType === 'counter' ? 'Counter Proposal' : `${actionType} Proposal`}
                            </Text>
                            <TouchableOpacity onPress={() => setActionModalVisible(false)}>
                                <Feather name="x" size={24} color={COLORS.title} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* Original Proposal Details */}
                            {selectedProposal && (
                                <View style={{ backgroundColor: '#F8F9FA', padding: 12, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#e9ecef' }}>
                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginBottom: 10 }}>
                                        Original Proposal from {selectedProposal.transporter?.company_name || selectedProposal.transporter_name || selectedProposal.company_name}
                                    </Text>
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                        <View style={{ width: '48%', marginBottom: 10 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Rate</Text>
                                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>₹{parseFloat(selectedProposal.transport_rate || 0).toFixed(2)}</Text>
                                        </View>
                                        <View style={{ width: '48%', marginBottom: 10 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Advance</Text>
                                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{parseFloat(selectedProposal.advance_percentage || 0).toFixed(2)}%</Text>
                                        </View>
                                        <View style={{ width: '48%' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Total Cost</Text>
                                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>₹{parseFloat(selectedProposal.total_freight_cost || (parseFloat(selectedProposal.transport_rate || 0) * parseFloat(detailsData?.total_quantity || 0))).toFixed(2)}</Text>
                                        </View>
                                        <View style={{ width: '48%' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Advance Amount</Text>
                                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>₹{parseFloat(selectedProposal.advance_amount || 0).toFixed(2)}</Text>
                                        </View>
                                    </View>
                                </View>
                            )}

                            {actionType === 'counter' && (
                                <View style={{ marginBottom: 15 }}>
                                    <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600', marginBottom: 10 }}>Your Counter Offer</Text>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
                                        <View style={{ width: '48%' }}>
                                            <Text style={{ ...FONTS.font, color: COLORS.title, marginBottom: 5 }}>Rate (₹) <Text style={{ color: 'red' }}>*</Text></Text>
                                            <TextInput
                                                style={{ borderWidth: 1, borderColor: '#e9ecef', borderRadius: 8, padding: 10, ...FONTS.font, color: COLORS.title }}
                                                placeholder="Rate"
                                                keyboardType="numeric"
                                                value={counterRate}
                                                onChangeText={setCounterRate}
                                            />
                                        </View>
                                        <View style={{ width: '48%' }}>
                                            <Text style={{ ...FONTS.font, color: COLORS.title, marginBottom: 5 }}>Advance (%) <Text style={{ color: 'red' }}>*</Text></Text>
                                            <TextInput
                                                style={{ borderWidth: 1, borderColor: '#e9ecef', borderRadius: 8, padding: 10, ...FONTS.font, color: COLORS.title }}
                                                placeholder="Advance %"
                                                keyboardType="numeric"
                                                value={counterAdvance}
                                                onChangeText={setCounterAdvance}
                                            />
                                        </View>
                                    </View>
                                    
                                    {/* Dynamic Counter Offer Summary */}
                                    <View style={{ backgroundColor: '#E6F4EA', padding: 12, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#bbf7d0' }}>
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: '#137333', marginBottom: 8 }}>Counter Offer Summary</Text>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                            <View style={{ width: '48%' }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#166534' }}>Total Cost</Text>
                                                <Text style={{ ...FONTS.font, color: '#137333', fontWeight: '700' }}>
                                                    ₹{((parseFloat(counterRate) || 0) * parseFloat(detailsData?.total_quantity || 0)).toFixed(2)}
                                                </Text>
                                            </View>
                                            <View style={{ width: '48%' }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#166534' }}>Advance Amount</Text>
                                                <Text style={{ ...FONTS.font, color: '#137333', fontWeight: '700' }}>
                                                    ₹{((parseFloat(counterRate) || 0) * parseFloat(detailsData?.total_quantity || 0) * (parseFloat(counterAdvance) || 0) / 100).toFixed(2)}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>

                                    <View style={{ marginBottom: 15 }}>
                                        <Text style={{ ...FONTS.font, color: COLORS.title, marginBottom: 5 }}>Payment Terms</Text>
                                        <TextInput
                                            style={{ borderWidth: 1, borderColor: '#e9ecef', borderRadius: 8, padding: 10, ...FONTS.font, color: COLORS.title }}
                                            placeholder="E.g. 30% advance, 70% on delivery"
                                            value={counterPaymentTerms}
                                            onChangeText={setCounterPaymentTerms}
                                        />
                                    </View>
                                </View>
                            )}

                            {actionType !== 'counter' && (
                                <View style={{ marginBottom: 15 }}>
                                    <Text style={{ ...FONTS.font, color: COLORS.title, marginBottom: 10, textAlign: 'center' }}>
                                        Are you sure you want to <Text style={{ fontWeight: 'bold' }}>{actionType}</Text> this proposal?
                                    </Text>
                                </View>
                            )}

                            <View style={{ marginBottom: 20 }}>
                                <Text style={{ ...FONTS.font, color: COLORS.title, marginBottom: 5 }}>Notes (Optional)</Text>
                                <TextInput
                                    style={{ borderWidth: 1, borderColor: '#e9ecef', borderRadius: 8, padding: 12, ...FONTS.font, color: COLORS.title, minHeight: 60, textAlignVertical: 'top' }}
                                    placeholder={actionType === 'counter' ? "Explain your counter offer..." : "Add any notes..."}
                                    multiline
                                    value={actionNotes}
                                    onChangeText={setActionNotes}
                                />
                            </View>

                            <TouchableOpacity
                                style={{
                                    backgroundColor: actionType === 'accept' ? '#0ab39c' : (actionType === 'counter' ? '#556ee6' : '#f46a6a'),
                                    padding: 15, borderRadius: 8, alignItems: 'center'
                                }}
                                onPress={submitProposalAction}
                                disabled={actionLoading}
                            >
                                {actionLoading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={{ ...FONTS.font, color: '#fff', fontWeight: '700', textTransform: 'capitalize' }}>
                                        {actionType === 'counter' ? 'Send Counter Offer' : `Confirm ${actionType}`}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
            
            {/* Custom Alert */}
            <CustomAlert
                visible={customAlert.visible}
                title={customAlert.title}
                message={customAlert.message}
                type={customAlert.type}
                onConfirm={hideCustomAlert}
                confirmText="OK"
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
    },
    tabItem: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 30,
        backgroundColor: '#F0F0F0',
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 5
    },
    tabItemActive: {
        backgroundColor: COLORS.primary,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5
    }
});

export default TransportRequestDetails;
