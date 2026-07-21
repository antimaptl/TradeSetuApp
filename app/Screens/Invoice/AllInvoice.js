import React, { useEffect, useState, useMemo, useRef } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl, Animated } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import { getAllInvoicesRequest } from '../../store/slices/invoice/invoiceSlice';

const AllInvoice = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const isFocused = useIsFocused();
    
    const [searchText, setSearchText] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    
    const { invoices, loading, error } = useSelector(state => state.invoice);
    
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (isFocused) {
            dispatch(getAllInvoicesRequest());
        }
    }, [isFocused, dispatch]);

    useEffect(() => {
        if (loading) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.1,
                        duration: 1000,
                        useNativeDriver: true
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 1000,
                        useNativeDriver: true
                    })
                ])
            ).start();
        } else {
            pulseAnim.stopAnimation();
            pulseAnim.setValue(1);
        }
    }, [loading, pulseAnim]);

    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getAllInvoicesRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    const displayData = useMemo(() => {
        if (invoices && invoices.length > 0) {
            return invoices.map(item => {
                const contract = item.contract || {};
                
                let status = 'Unpaid';
                if (item.status === 'paid' || item.status === 'Paid') {
                    status = 'Paid';
                } else if (item.status === 'cancelled' || item.status === 'Cancelled') {
                    status = 'Cancelled';
                } else if (item.status === 'amended' || item.status === 'Amended') {
                    status = 'Amended';
                } else if (item.status === 'pending' || item.status === 'Pending') {
                    status = 'Pending';
                }
                
                return {
                    ...item,
                    id: item.invoice_no || item.invoice_number || `INV-${item.id}`,
                    realId: item.id,
                    type: item.type_of_invoice || item.invoice_type || 'Proforma Invoice',
                    amount: item.invoiced_amount || item.invoice_amount ? `₹${Number(item.invoiced_amount || item.invoice_amount).toLocaleString('en-IN')}` : '₹0',
                    date: item.invoice_date ? new Date(item.invoice_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A',
                    dueDate: item.payment_due_date ? new Date(item.payment_due_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A',
                    status: status,
                    contractId: contract.contract_number || 'N/A',
                };
            });
        }
        return [];
    }, [invoices]);

    const filteredData = useMemo(() => {
        return displayData.filter(item =>
            item.id.toLowerCase().includes(searchText.toLowerCase()) ||
            item.type.toLowerCase().includes(searchText.toLowerCase()) ||
            item.contractId.toLowerCase().includes(searchText.toLowerCase())
        );
    }, [displayData, searchText]);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'All Invoices'}
                rightActions={
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate('SendNewInvoice')}
                        style={{
                            paddingHorizontal: 16,
                            paddingVertical: 6,
                            borderRadius: 6,
                            backgroundColor: COLORS.primary,
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                        }}
                    >
                        <Feather name="plus" size={16} color={COLORS.white} />
                        <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.white, fontSize: 13, top: -1 }}>Create New</Text>
                    </TouchableOpacity>
                }
            />
            <ScrollView 
                contentContainerStyle={{ paddingBottom: 20 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            >
                <View style={GlobalStyleSheet.container}>
                    {/* Search Bar */}
                    <View style={{ marginBottom: 15, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, paddingHorizontal: 15, borderRadius: SIZES.radius, height: 48, ...GlobalStyleSheet.shadow }}>
                        <Feather name="search" size={20} color={COLORS.text} />
                        <TextInput
                            style={{ ...FONTS.font, flex: 1, marginLeft: 10, color: COLORS.title }}
                            placeholder="Search by Invoice ID or Contract..."
                            placeholderTextColor={COLORS.text}
                            value={searchText}
                            onChangeText={setSearchText}
                        />
                    </View>

                    {loading && !refreshing && displayData.length === 0 ? (
                        <View style={{ padding: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 15 }}>Loading invoices...</Text>
                        </View>
                    ) : filteredData.length === 0 ? (
                        <View style={{
                            paddingHorizontal: 25,
                            paddingVertical: 50,
                            alignItems: 'center',
                            backgroundColor: COLORS.white,
                            borderRadius: 20,
                            borderWidth: 1.5,
                            borderColor: '#F0EAF0',
                            ...GlobalStyleSheet.shadow,
                            marginTop: 10,
                        }}>
                            <Animated.View style={{
                                width: 84,
                                height: 84,
                                borderRadius: 42,
                                backgroundColor: COLORS.primaryLight,
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: 20,
                                transform: [{ scale: pulseAnim }],
                                shadowColor: COLORS.primary,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.1,
                                shadowRadius: 6,
                                elevation: 3
                            }}>
                                <Feather name="file-text" size={38} color={COLORS.primary} />
                            </Animated.View>
                            <Text style={{ ...FONTS.h5, color: COLORS.title, fontWeight: '700', textAlign: 'center' }}>No Invoices Found</Text>
                            <Text style={{ ...FONTS.fontSm, color: COLORS.text, textAlign: 'center', marginTop: 8, marginHorizontal: 20, opacity: 0.7, lineHeight: 18 }}>
                                There are no invoices recorded at the moment.
                            </Text>
                        </View>
                    ) : (
                        filteredData.map((data, index) => {
                            return (
                                <View
                                    key={index}
                                    style={{
                                        ...GlobalStyleSheet.card,
                                        padding: 15,
                                        marginBottom: 10,
                                        ...GlobalStyleSheet.shadow,
                                        borderRadius: 12,
                                    }}
                                >
                                    <View>
                                        {/* Header Row */}
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <View>
                                                <Text style={{ ...FONTS.h6, color: '#1f2937', fontWeight: '700' }}>{data.id}</Text>
                                                <Text style={{ ...FONTS.fontSm, color: '#6b7280', marginTop: 2 }}>Contract: {data.contractId} · Type: {data.type}</Text>
                                            </View>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                                <View style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, backgroundColor: '#fef3c7' }}>
                                                    <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: '#d97706' }}>{data.status}</Text>
                                                </View>
                                                <Text style={{ ...FONTS.h6, color: '#059669', fontWeight: '700' }}>{data.amount}</Text>
                                            </View>
                                        </View>

                                        {/* Info Row */}
                                        <View style={{ marginTop: 15, backgroundColor: '#f8fafc', padding: 12, borderRadius: 8 }}>
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
                                                <View style={{ flex: 1 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#6b7280', fontWeight: '600' }}>Invoice Date</Text>
                                                    <Text style={{ ...FONTS.fontSm, color: '#1f2937', fontWeight: '700', marginTop: 2 }}>{data.date}</Text>
                                                </View>
                                                <View style={{ flex: 1 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#6b7280', fontWeight: '600' }}>Due Date</Text>
                                                    <Text style={{ ...FONTS.fontSm, color: '#1f2937', fontWeight: '700', marginTop: 2 }}>{data.dueDate}</Text>
                                                </View>
                                            </View>
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                                <View style={{ flex: 1 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#6b7280', fontWeight: '600' }}>Multi Commodity</Text>
                                                    <Text style={{ ...FONTS.fontSm, color: '#1f2937', fontWeight: '700', marginTop: 2 }}>{(data.commodityDetails || data.commodity_details || []).length > 1 ? 'Yes' : 'No'}</Text>
                                                </View>
                                                <View style={{ flex: 1 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#6b7280', fontWeight: '600' }}>Balance Amount</Text>
                                                    <Text style={{ ...FONTS.fontSm, color: '#1f2937', fontWeight: '700', marginTop: 2 }}>-</Text>
                                                </View>
                                            </View>
                                        </View>

                                        {/* Commodity Details */}
                                        <View style={{ marginTop: 15 }}>
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.title, marginBottom: 8 }}>Commodity Details</Text>
                                            {(() => {
                                                let commodities = data.commodityDetails || data.commodity_details || [];
                                                // Fallback if commodity is single or top-level
                                                if (commodities.length === 0 && (data.commodity_name || data.commodity_id || data.commodity)) {
                                                    commodities = [{
                                                        id: data.commodity_id || '-',
                                                        commodity_name: data.commodity_name || data.commodity || 'N/A',
                                                        quantity: data.quantity,
                                                        quantity_unit: data.quantity_unit,
                                                        price: data.price || data.unit_price,
                                                        line_amount: data.line_amount
                                                    }];
                                                }
                                                const itemsToRender = commodities.length > 0 ? commodities : [{}];
                                                return itemsToRender.map((cmd, idx) => {
                                                    const cid = cmd.id || cmd.commodity_id || cmd.commodity_name || '-';
                                                    const qty = cmd.quantity ? `${cmd.quantity} ${cmd.quantity_unit || ''}`.trim() : '-';
                                                    const price = cmd.price ? `₹${cmd.price}` : '-';
                                                    const lineAmt = cmd.line_amount ? `₹${cmd.line_amount}` : (cmd.quantity && cmd.price ? `₹${Number(cmd.quantity) * Number(cmd.price)}` : '-');
                                                    return (
                                                        <View key={idx} style={{ backgroundColor: COLORS.white, borderWidth: 1, borderColor: '#f3f4f6', borderRadius: 8, padding: 12, marginBottom: 8 }}>
                                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                                                                <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: '#4b5563', flex: 1 }} numberOfLines={1}>{cid}</Text>
                                                                <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.primary }}>{lineAmt}</Text>
                                                            </View>
                                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                                                <Text style={{ ...FONTS.fontXs, color: '#6b7280' }}>Qty: <Text style={{ color: COLORS.title, fontWeight: '600' }}>{qty}</Text></Text>
                                                                <Text style={{ ...FONTS.fontXs, color: '#6b7280' }}>Price: <Text style={{ color: COLORS.title, fontWeight: '600' }}>{price}</Text></Text>
                                                            </View>
                                                        </View>
                                                    );
                                                });
                                            })()}
                                        </View>
                                        
                                        {/* Actions */}
                                        <View style={{ flexDirection: 'row', gap: 10, marginTop: 15 }}>
                                            <TouchableOpacity
                                                onPress={() => navigation.navigate('InvoiceDetails', { invoiceId: data.realId })}
                                                style={{ flex: 1, backgroundColor: COLORS.input, paddingVertical: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 }}
                                            >
                                                <Feather name="eye" size={16} color={COLORS.text} />
                                                <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.text }}>View</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                onPress={() => navigation.navigate('AmendAnInvoice')}
                                                style={{ flex: 1, backgroundColor: COLORS.secondary, paddingVertical: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 }}
                                            >
                                                <Feather name="edit" size={16} color={COLORS.white} />
                                                <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.white }}>Amend</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                onPress={() => navigation.navigate('CancelAnInvoice')}
                                                style={{ flex: 1, backgroundColor: '#fee2e2', paddingVertical: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 }}
                                            >
                                                <Feather name="x-circle" size={16} color={COLORS.danger} />
                                                <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.danger }}>Cancel</Text>
                                            </TouchableOpacity>
                                        </View>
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

export default AllInvoice;
