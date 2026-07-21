import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Image, ActivityIndicator, RefreshControl, Alert, Modal, Animated, Dimensions, Easing, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getContractDetailsWithInvoicesRequest, resetSendNewInvoiceDetails } from '../../store/slices/invoice/sendNewInvoiceDetails/sendNewInvoiceDetailsSlice';

const SendNewInvoiceDetails = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const dispatch = useDispatch();
    const { contractId } = route.params || {};
    const [activeTab, setActiveTab] = useState('Overview');
    const [refreshing, setRefreshing] = useState(false);

    // Modal State
    const [modalVisible, setModalVisible] = useState(false);
    const { width } = Dimensions.get('window');
    const slideAnim = useRef(new Animated.Value(width)).current;

    const openModal = () => {
        setModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    };

    const closeModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setModalVisible(false);
        });
    };

    // Redux state
    const { contract, loading, error } = useSelector(state => state.sendNewInvoiceDetails);

    // Fetch contract details on mount
    useEffect(() => {
        if (contractId) {
            dispatch(getContractDetailsWithInvoicesRequest(contractId));
        }

        return () => {
            dispatch(resetSendNewInvoiceDetails());
        };
    }, [contractId, dispatch]);

    // Refresh handler
    const onRefresh = () => {
        if (contractId) {
            setRefreshing(true);
            dispatch(getContractDetailsWithInvoicesRequest(contractId));
            setTimeout(() => setRefreshing(false), 1000);
        }
    };

    // Helper function to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString();
        } catch {
            return dateString;
        }
    };

    // Helper function to format date range
    const formatDateRange = (from, to) => {
        if (!from || !to) return 'N/A';
        try {
            const fromDate = new Date(from).toLocaleDateString();
            const toDate = new Date(to).toLocaleDateString();
            return `${fromDate} to ${toDate}`;
        } catch {
            return 'N/A';
        }
    };

    const StatusBadge = ({ status }) => {
        let color = COLORS.success;
        let bg = '#E6F7ED';
        if (status === 'Pending' || status === 'pending') { color = '#FFB020'; bg = '#FFF7E6'; }
        if (status === 'Cancelled' || status === 'cancelled') { color = COLORS.danger; bg = '#FEECEC'; }

        return (
            <View style={{ backgroundColor: bg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 }}>
                <Text style={{ ...FONTS.fontXs, fontWeight: 'bold', color: color, textTransform: 'uppercase' }}>
                    <Feather name={status === 'Active' || status === 'active' ? 'check-circle' : 'clock'} size={10} /> {status}
                </Text>
            </View>
        );
    };

    const SectionHeader = ({ icon, title, count }) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15, marginTop: 5 }}>
            <Feather name={icon} size={18} color={COLORS.primary} style={{ marginRight: 8 }} />
            <Text style={{ ...FONTS.h6, color: COLORS.primary }}>{title} {count ? `(${count})` : ''}</Text>
        </View>
    );

    const InfoRow = ({ label, value, icon, fullWidth }) => (
        <View style={{ marginBottom: 15, width: fullWidth ? '100%' : '48%' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                {icon && <Feather name={icon} size={12} color={COLORS.text} style={{ marginRight: 5 }} />}
                <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>{label}</Text>
            </View>
            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{value || '-'}</Text>
        </View>
    );

    const tabs = [
        { name: 'Overview', icon: 'grid' },
        { name: 'Parties', icon: 'users' },
        { name: 'Delivery', icon: 'truck' },
        { name: 'Payment', icon: 'credit-card' },
        { name: 'Commodity', icon: 'package' },
        { name: 'Invoices', icon: 'file-text' },
    ];

    // Loading state
    if (loading && !contract && !refreshing) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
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
            <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
                <Header titleLeft leftIcon={'back'} title={'Contract Details'} />
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 }}>
                    <Feather name="alert-circle" size={64} color={COLORS.danger} />
                    <Text style={{ ...FONTS.h5, color: COLORS.danger, marginTop: 20, textAlign: 'center' }}>Error Loading Contract</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10, textAlign: 'center' }}>{error}</Text>
                    <TouchableOpacity
                        onPress={() => contractId && dispatch(getContractDetailsWithInvoicesRequest(contractId))}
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
            <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
                <Header titleLeft leftIcon={'back'} title={'Contract Details'} />
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 }}>
                    <Feather name="file-text" size={64} color={COLORS.text} />
                    <Text style={{ ...FONTS.h5, color: COLORS.title, marginTop: 20 }}>No Contract Found</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10, textAlign: 'center' }}>The requested contract could not be found.</Text>
                </View>
            </SafeAreaView>
        );
    }

    const renderTabContent = () => {
        const commodities = contract.commodity_details || contract.commodityDetails || [];
        const invoices = contract.invoices || contract.invoice_details || [];

        switch (activeTab) {
            case 'Overview':
                return (
                    <>
                        {/* Basic Information */}
                        <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15 }]}>
                            <SectionHeader icon="info" title="Basic Information" />
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Contract Number" value={contract.contract_number} icon="file-text" />
                                <InfoRow label="Broker For" value={contract.broker_for} icon="user" />
                                <InfoRow label="Transportation By" value={contract.transportation_by} icon="truck" />
                                <InfoRow label="Incoterm" value={contract.incoterm} icon="briefcase" />
                                <InfoRow label="Entity Name" value={contract.entity_name} icon="home" />
                                <InfoRow label="Status" value={contract.status} icon="check-circle" />
                            </View>
                        </View>

                        {/* Parties Information */}
                        <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15 }]}>
                            <SectionHeader icon="users" title="Parties Information" />
                            {/* Seller */}
                            <View style={{ backgroundColor: '#F0F9FF', padding: 12, borderRadius: 8, marginBottom: 12 }}>
                                <Text style={{ ...FONTS.font, fontWeight: '700', color: '#0070BA', marginBottom: 10 }}>Seller Details</Text>
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                    <InfoRow label="Seller Name" value={contract.seller_name} fullWidth />
                                    <InfoRow label="Representative" value={contract.seller_representative_name} />
                                    <InfoRow label="Broker" value={contract.seller_broker_name} />
                                </View>
                            </View>
                            {/* Buyer */}
                            <View style={{ backgroundColor: '#FFF0F0', padding: 12, borderRadius: 8 }}>
                                <Text style={{ ...FONTS.font, fontWeight: '700', color: '#E91E63', marginBottom: 10 }}>Buyer Details</Text>
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                    <InfoRow label="Buyer Name" value={contract.buyer_name} fullWidth />
                                    <InfoRow label="Representative" value={contract.buyer_representative_name} />
                                    <InfoRow label="Broker" value={contract.buyer_broker_name} />
                                </View>
                            </View>
                        </View>

                        {/* Delivery Information */}
                        <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15 }]}>
                            <SectionHeader icon="truck" title="Delivery Information" />
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Origin" value={contract.origin} icon="map-pin" />
                                <InfoRow label="Destination" value={contract.destination} icon="map-pin" />
                                <InfoRow label="Delivery Basis" value={contract.delivery_basis} icon="clipboard" />
                                <InfoRow label="Delivery Period" value={formatDateRange(contract.delivery_period_from, contract.delivery_period_to)} icon="calendar" fullWidth />
                            </View>
                        </View>

                        {/* Payment Terms */}
                        <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15 }]}>
                            <SectionHeader icon="credit-card" title="Payment Terms" />
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Payment Term" value={contract.payment_term} icon="dollar-sign" />
                                <InfoRow label="Free Time" value={contract.free_time ? `${contract.free_time} ${contract.free_time_unit || ''}` : 'N/A'} icon="clock" />
                                <InfoRow label="Demurrage" value={contract.demurrage ? `₹${contract.demurrage}/${contract.demurrage_unit || ''}` : 'N/A'} icon="alert-circle" fullWidth />
                            </View>
                        </View>

                        {/* Commodity Summary */}
                        <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15 }]}>
                            <SectionHeader icon="package" title="Commodity Summary" count={commodities.length} />
                            {commodities.length > 0 ? (
                                commodities.map((commodity, index) => (
                                    <View key={commodity.id || index} style={{
                                        backgroundColor: '#F8F9FA',
                                        padding: 12,
                                        borderRadius: 8,
                                        marginBottom: index < commodities.length - 1 ? 10 : 0,
                                        borderLeftWidth: 3,
                                        borderLeftColor: COLORS.primary
                                    }}>
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginBottom: 5 }}>
                                            {commodity.commodity_name || 'N/A'}
                                        </Text>
                                        <View style={{ marginTop: 6 }}>
                                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 8 }}>
                                                {commodity.subcategory_name || commodity.commodity_subcategory_name ? (
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text }}><Text style={{ fontWeight: '600' }}>Subcat:</Text> {commodity.subcategory_name || commodity.commodity_subcategory_name}</Text>
                                                ) : null}
                                                {commodity.variety_name || commodity.commodity_variety_name ? (
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text }}><Text style={{ fontWeight: '600' }}>Variety:</Text> {commodity.variety_name || commodity.commodity_variety_name}</Text>
                                                ) : null}
                                                {commodity.quality_type || commodity.commodity_quality_type ? (
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text }}><Text style={{ fontWeight: '600' }}>Quality:</Text> {commodity.quality_type || commodity.commodity_quality_type}</Text>
                                                ) : null}
                                            </View>
                                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, backgroundColor: '#f1f5f9', padding: 8, borderRadius: 6 }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.title }}><Text style={{ fontWeight: '600', color: COLORS.text }}>Qty:</Text> {commodity.quantity ? `${commodity.quantity} ${commodity.quantity_unit || ''}` : 'N/A'}</Text>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.title }}><Text style={{ fontWeight: '600', color: COLORS.text }}>Price:</Text> {commodity.price ? `₹${commodity.price}/${commodity.price_unit || ''}` : 'N/A'}</Text>
                                            </View>
                                        </View>
                                    </View>
                                ))
                            ) : (
                                <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', paddingVertical: 10 }}>
                                    No commodity details available
                                </Text>
                            )}
                        </View>

                        {/* Invoice Summary */}
                        <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow]}>
                            <SectionHeader icon="file-text" title="Invoice Summary" count={invoices.length} />
                            {invoices.length > 0 ? (
                                invoices.map((invoice, index) => (
                                    <View key={invoice.id || index} style={{
                                        backgroundColor: '#F8F9FA',
                                        padding: 12,
                                        borderRadius: 8,
                                        marginBottom: index < invoices.length - 1 ? 10 : 0,
                                        borderLeftWidth: 3,
                                        borderLeftColor: invoice.type_of_invoice === 'Final Invoice' ? COLORS.success : COLORS.primary
                                    }}>
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginBottom: 5 }}>
                                            {invoice.invoice_no || invoice.invoice_number || 'N/A'}
                                        </Text>
                                        <View style={{ marginTop: 6 }}>
                                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 8 }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.title }}><Text style={{ fontWeight: '600', color: COLORS.text }}>Amount:</Text> {invoice.invoiced_amount || invoice.amount ? `₹${invoice.invoiced_amount || invoice.amount}` : 'N/A'}</Text>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.title }}><Text style={{ fontWeight: '600', color: COLORS.text }}>Status:</Text> {(invoice.status || 'Pending').toUpperCase()}</Text>
                                                {invoice.invoice_date || invoice.date ? (
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.title }}><Text style={{ fontWeight: '600', color: COLORS.text }}>Date:</Text> {formatDate(invoice.invoice_date || invoice.date)}</Text>
                                                ) : null}
                                            </View>
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f1f5f9', padding: 8, borderRadius: 6 }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.title }}>
                                                    <Text style={{ fontWeight: '600', color: COLORS.text }}>Due:</Text> {invoice.payment_due_date ? formatDate(invoice.payment_due_date) : 'N/A'}
                                                </Text>
                                                {invoice.document_path || invoice.upload_invoice ? (
                                                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#E3F2FD', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 }}>
                                                        <Feather name="file-text" size={12} color="#1976D2" style={{ marginRight: 5 }} />
                                                        <Text style={{ ...FONTS.fontXs, color: "#1976D2", fontWeight: '700' }}>View Doc</Text>
                                                    </TouchableOpacity>
                                                ) : null}
                                            </View>
                                        </View>
                                    </View>
                                ))
                            ) : (
                                <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', paddingVertical: 10 }}>
                                    No invoices available
                                </Text>
                            )}
                        </View>
                    </>
                );

            case 'Parties':
                return (
                    <View>
                        {/* Seller Info */}
                        <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15 }]}>
                            <SectionHeader icon="user-minus" title="Seller Information" />
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Seller Name" value={contract.seller_name} fullWidth />
                                <InfoRow label="Representative" value={contract.seller_representative_name} />
                                <InfoRow label="Broker" value={contract.seller_broker_name} />
                                <InfoRow label="Brokerage Amount" value={contract.seller_brokerage_amount ? `${contract.seller_brokerage_amount} ${contract.seller_brokerage_amount_unit || ''}` : 'N/A'} />
                            </View>
                        </View>

                        {/* Buyer Info */}
                        <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow]}>
                            <SectionHeader icon="user-plus" title="Buyer Information" />
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Buyer Name" value={contract.buyer_name} fullWidth />
                                <InfoRow label="Representative" value={contract.buyer_representative_name} />
                                <InfoRow label="Broker" value={contract.buyer_broker_name} />
                                <InfoRow label="Brokerage Amount" value={contract.buyer_brokerage_amount ? `${contract.buyer_brokerage_amount} ${contract.buyer_brokerage_amount_unit || ''}` : 'N/A'} />
                            </View>
                        </View>
                    </View>
                );

            case 'Delivery':
                return (
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow]}>
                        <SectionHeader icon="truck" title="Delivery Information" />
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                            <InfoRow label="Origin" value={contract.origin} icon="map-pin" />
                            <InfoRow label="Destination" value={contract.destination} icon="map-pin" />
                            <InfoRow label="Delivery Basis" value={contract.delivery_basis} icon="clipboard" />
                            <InfoRow label="Delivery Period" value={formatDateRange(contract.delivery_period_from, contract.delivery_period_to)} icon="calendar" fullWidth />
                            <InfoRow label="Quantity/Quality Final At" value={contract.quantity_quality_final_at} icon="check-square" fullWidth />
                        </View>
                    </View>
                );

            case 'Payment':
                return (
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow]}>
                        <SectionHeader icon="credit-card" title="Payment Terms" />
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                            <InfoRow label="Payment Term" value={contract.payment_term} icon="dollar-sign" />
                            <InfoRow label="Free Time" value={contract.free_time ? `${contract.free_time} ${contract.free_time_unit || ''}` : 'N/A'} icon="clock" />
                            <InfoRow label="Demurrage" value={contract.demurrage ? `₹${contract.demurrage}/${contract.demurrage_unit || ''}` : 'N/A'} icon="alert-circle" fullWidth />
                        </View>
                    </View>
                );

            case 'Commodity':
                return (
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow]}>
                        <SectionHeader icon="package" title="Commodity Details" count={commodities.length} />
                        {commodities.length > 0 ? (
                            commodities.map((commodity, index) => (
                                <View key={commodity.id || index} style={{
                                    backgroundColor: '#F8F9FA',
                                    padding: 15,
                                    borderRadius: 12,
                                    marginBottom: 15,
                                    borderLeftWidth: 4,
                                    borderLeftColor: COLORS.primary
                                }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                                        <View style={{
                                            width: 32,
                                            height: 32,
                                            borderRadius: 16,
                                            backgroundColor: '#E8F5E9',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            marginRight: 10
                                        }}>
                                            <Feather name="package" size={18} color="#4CAF50" />
                                        </View>
                                        <Text style={{ ...FONTS.h6, color: COLORS.title, flex: 1 }}>
                                            {commodity.commodity_name || 'N/A'}
                                        </Text>
                                    </View>
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                        <InfoRow label="Subcategory" value={commodity.subcategory_name || commodity.commodity_subcategory_name} />
                                        <InfoRow label="Variety" value={commodity.variety_name || commodity.commodity_variety_name} />
                                        <InfoRow label="Quantity" value={commodity.quantity ? `${commodity.quantity} ${commodity.quantity_unit || ''}` : 'N/A'} />
                                        <InfoRow label="Price" value={commodity.price ? `₹${commodity.price}/${commodity.price_unit || ''}` : 'N/A'} />
                                        {commodity.quality_rebate_schedule_name && (
                                            <InfoRow label="Quality Schedule" value={commodity.quality_rebate_schedule_name} fullWidth />
                                        )}
                                    </View>
                                </View>
                            ))
                        ) : (
                            <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', paddingVertical: 20 }}>
                                No commodity details available
                            </Text>
                        )}
                    </View>
                );

            case 'Invoices':
                return (
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow]}>
                        <SectionHeader icon="file-text" title="Invoice Details" count={invoices.length} />
                        {invoices.length > 0 ? (
                            invoices.map((invoice, index) => (
                                <View key={invoice.id || index} style={{
                                    backgroundColor: '#F8F9FA',
                                    padding: 15,
                                    borderRadius: 12,
                                    marginBottom: 15,
                                    borderLeftWidth: 4,
                                    borderLeftColor: invoice.type_of_invoice === 'Final Invoice' ? COLORS.success : COLORS.primary
                                }}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                        <Text style={{ ...FONTS.h6, color: COLORS.title }}>
                                            {invoice.invoice_no || invoice.invoice_number || 'N/A'}
                                        </Text>
                                        <View style={{
                                            paddingHorizontal: 10,
                                            paddingVertical: 4,
                                            borderRadius: 12,
                                            backgroundColor: invoice.type_of_invoice === 'Final Invoice' ? '#E6F7ED' :
                                                invoice.type_of_invoice === 'Proforma Invoice' ? '#E3F2FD' : '#FFF7E6'
                                        }}>
                                            <Text style={{
                                                ...FONTS.fontXs,
                                                fontWeight: 'bold',
                                                color: invoice.type_of_invoice === 'Final Invoice' ? COLORS.success :
                                                    invoice.type_of_invoice === 'Proforma Invoice' ? '#1976D2' : '#FFB020'
                                            }}>
                                                {invoice.type_of_invoice || 'N/A'}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                        <InfoRow label="Amount" value={invoice.invoiced_amount || invoice.amount ? `₹${invoice.invoiced_amount || invoice.amount}` : 'N/A'} icon="dollar-sign" />
                                        <InfoRow label="Invoice Date" value={formatDate(invoice.invoice_date)} icon="calendar" />
                                        <InfoRow label="Payment Due Date" value={formatDate(invoice.payment_due_date)} icon="calendar" />
                                        <InfoRow
                                            label="Status"
                                            value={
                                                <View style={{
                                                    paddingHorizontal: 8,
                                                    paddingVertical: 3,
                                                    borderRadius: 10,
                                                    backgroundColor:
                                                        invoice.status === 'paid' ? '#E6F7ED' :
                                                            invoice.status === 'pending' ? '#FFF7E6' :
                                                                invoice.status === 'overdue' ? '#FEECEC' : '#F0F0F0',
                                                    alignSelf: 'flex-start'
                                                }}>
                                                    <Text style={{
                                                        ...FONTS.fontXs,
                                                        fontWeight: 'bold',
                                                        color:
                                                            invoice.status === 'paid' ? COLORS.success :
                                                                invoice.status === 'pending' ? '#FFB020' :
                                                                    invoice.status === 'overdue' ? COLORS.danger : COLORS.text
                                                    }}>
                                                        {(invoice.status || 'Pending').toUpperCase()}
                                                    </Text>
                                                </View>
                                            }
                                        />
                                    </View>
                                    {(invoice.upload_invoice || invoice.document_path) && (
                                        <TouchableOpacity
                                            style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                backgroundColor: COLORS.primary,
                                                paddingHorizontal: 12,
                                                paddingVertical: 8,
                                                borderRadius: 8,
                                                marginTop: 10,
                                                alignSelf: 'flex-start'
                                            }}
                                            onPress={() => Alert.alert('Document', 'Open document viewer')}
                                        >
                                            <Feather name="file-text" size={16} color={COLORS.white} style={{ marginRight: 6 }} />
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.white }}>View Document</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            ))
                        ) : (
                            <View style={{ alignItems: 'center', paddingVertical: 30 }}>
                                <View style={{
                                    width: 80,
                                    height: 80,
                                    borderRadius: 40,
                                    backgroundColor: '#F0F0F0',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: 15
                                }}>
                                    <Feather name="file-text" size={40} color={COLORS.text} />
                                </View>
                                <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 5 }}>No Invoices Found</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center' }}>
                                    No invoices have been created for this contract yet
                                </Text>
                            </View>
                        )}
                    </View>
                );

            default:
                return null;
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Contract Details'} />

            <ScrollView
                contentContainerStyle={{ paddingBottom: 100 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} tintColor={COLORS.primary} />
                }
            >
                <View style={GlobalStyleSheet.container}>
                    {/* Contract Header */}
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15 }]}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <View style={{ flex: 1 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.primary, marginBottom: 5 }}>
                                    {contract.contract_number || 'N/A'}
                                </Text>
                                <Text style={{ ...FONTS.font, color: COLORS.text }}>
                                    {contract.entity_name || 'N/A'}
                                </Text>
                            </View>
                            <StatusBadge status={contract.status || 'Pending'} />
                        </View>
                    </View>

                    {/* Tabs */}
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15 }]}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View style={{ flexDirection: 'row', gap: 10 }}>
                                {tabs.map((tab) => (
                                    <TouchableOpacity
                                        key={tab.name}
                                        onPress={() => setActiveTab(tab.name)}
                                        style={{
                                            paddingHorizontal: 16,
                                            paddingVertical: 10,
                                            borderRadius: 20,
                                            backgroundColor: activeTab === tab.name ? COLORS.primary : 'transparent',
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            gap: 6,
                                        }}
                                    >
                                        <Feather
                                            name={tab.icon}
                                            size={16}
                                            color={activeTab === tab.name ? COLORS.white : COLORS.text}
                                        />
                                        <Text style={{
                                            ...FONTS.font,
                                            ...FONTS.fontBold,
                                            color: activeTab === tab.name ? COLORS.white : COLORS.text
                                        }}>
                                            {tab.name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>
                    </View>

                    {/* Tab Content */}
                    {renderTabContent()}
                </View>
            </ScrollView>
            {/* <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 15, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: '#eee', elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: -3 }, shadowOpacity: 0.1, shadowRadius: 4 }}>
                <TouchableOpacity
                    onPress={openModal}
                    style={{
                        backgroundColor: COLORS.primary,
                        paddingVertical: 14,
                        borderRadius: 12,
                        alignItems: 'center',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        gap: 8
                    }}
                >
                    <Feather name="send" size={18} color={COLORS.white} />
                    <Text style={{ ...FONTS.font, color: COLORS.white, fontWeight: '700' }}>Proceed to Send Invoice</Text>
                </TouchableOpacity>
            </View>

            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={closeModal}
            >
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 }}>
                    <TouchableWithoutFeedback onPress={closeModal}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>
                    
                    <Animated.View style={{
                        width: '100%',
                        maxWidth: 400,
                        backgroundColor: COLORS.white,
                        borderRadius: 24,
                        padding: 25,
                        transform: [{ translateX: slideAnim }],
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                    }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <View style={{ height: 50, width: 50, borderRadius: 14, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 15 }}>
                                    <Feather name="file-text" size={24} color={COLORS.primary} />
                                </View>
                                <View>
                                    <Text style={{ ...FONTS.h5, color: COLORS.title }}>Send Invoice</Text>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>{contract.contract_number}</Text>
                                </View>
                            </View>
                            <TouchableOpacity onPress={closeModal} style={{ height: 36, width: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F4EFF4', borderRadius: 18 }}>
                                <Feather name="x" size={20} color={COLORS.title} />
                            </TouchableOpacity>
                        </View>
                        
                        <View style={{ height: 1, backgroundColor: '#F2EAF2', marginBottom: 20 }} />
                        
                        <Text style={{ ...FONTS.font, color: COLORS.text, marginBottom: 20, textAlign: 'center', lineHeight: 22 }}>
                            You are about to proceed with sending an invoice for this contract. Would you like to continue?
                        </Text>
                        
                        <View style={{ flexDirection: 'row', gap: 12 }}>
                            <TouchableOpacity
                                onPress={closeModal}
                                style={{ flex: 1, backgroundColor: '#f1f5f9', paddingVertical: 14, borderRadius: 12, alignItems: 'center' }}
                            >
                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.text }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => {
                                    closeModal();
                                    Alert.alert("Success", "Invoice flow initialized!");
                                }}
                                style={{ flex: 1.5, backgroundColor: COLORS.primary, paddingVertical: 14, borderRadius: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}
                            >
                                <Feather name="arrow-right" size={18} color={COLORS.white} />
                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white }}>Continue</Text>
                            </TouchableOpacity>
                        </View>
                    </Animated.View>
                </View>
            </Modal> */}
        </SafeAreaView>
    );
};

export default SendNewInvoiceDetails;
