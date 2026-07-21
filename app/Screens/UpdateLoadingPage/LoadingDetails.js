import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';

const LoadingDetails = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { contract } = route.params || {};
    const [activeTab, setActiveTab] = useState('Overview');

    // Helper functions
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString();
        } catch {
            return dateString;
        }
    };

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

    // Extract data from contract
    const contractData = {
        id: contract?.id || 'N/A',
        createdDate: contract?.createdAt ? formatDate(contract.createdAt) : 'N/A',
        status: contract?.status || 'Active',
        basicInfo: {
            contractNumber: contract?.contract_number || contract?.contract_no || 'N/A',
            brokerFor: contract?.broker_for || 'N/A',
            transportation: contract?.transportation_by || 'N/A',
            incoterm: contract?.incoterm || 'N/A',
            entity: contract?.entity_name || 'N/A'
        },
        parties: {
            seller: {
                name: contract?.seller_name || 'N/A',
                rep: contract?.seller_representative_name || 'N/A',
                broker: contract?.seller_broker_name || 'N/A',
                brokerRep: contract?.seller_broker_representative_name || 'N/A'
            },
            buyer: {
                name: contract?.buyer_name || 'N/A',
                rep: contract?.buyer_representative_name || 'N/A',
                broker: contract?.buyer_broker_name || 'N/A',
                brokerRep: contract?.buyer_broker_representative_name || 'N/A'
            }
        },
        commodities: contract?.commodityDetails || [],
        delivery: {
            origin: contract?.origin || 'N/A',
            destination: contract?.destination || 'N/A',
            deliveryBasis: contract?.delivery_basis || 'N/A',
            period: formatDateRange(contract?.delivery_period_from, contract?.delivery_period_to),
            finalQuantity: contract?.quantity_quality_final_at || 'N/A'
        },
        payment: {
            term: contract?.payment_term || 'N/A',
            freeTime: contract?.free_time ? `${contract.free_time} ${contract.free_time_unit || ''}` : 'N/A',
            demurrage: contract?.demurrage ? `${contract.demurrage} ${contract.demurrage_unit || ''}` : 'N/A'
        },
        otherTerms: contract?.others_terms || 'N/A',
        invoices: contract?.invoices || [],
        loadings: contract?.loadings || []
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
        { name: 'Loading', icon: 'truck' }, // Changed from Invoice to Loading
        { name: 'Delivery', icon: 'map-pin' },
        { name: 'Payment', icon: 'credit-card' },
        { name: 'Commodity', icon: 'box' },
    ];

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header titleLeft leftIcon={'back'} title={'Loading Details'} />

            {/* Tabs */}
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
                                fontWeight: '600',
                                color: activeTab === tab.name ? COLORS.white : COLORS.text
                            }}>{tab.name}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 100, padding: 15 }}>

                {/* Top Summary Card */}
                <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: COLORS.primary }]}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <View>
                            <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 4 }}>{contractData.id}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Feather name="calendar" size={12} color={COLORS.text} style={{ marginRight: 5 }} />
                                <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>Date: {contractData.createdDate}</Text>
                            </View>
                        </View>
                        <View style={{ backgroundColor: '#E6F7ED', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 }}>
                            <Text style={{ ...FONTS.fontXs, fontWeight: 'bold', color: COLORS.success, textTransform: 'uppercase' }}>
                                <Feather name='check-circle' size={10} /> Active
                            </Text>
                        </View>
                    </View>
                </View>

                {/* --- LOADING SECTION (Card View) --- */}
                {(activeTab === 'Overview' || activeTab === 'Loading') && (
                    <View style={{ marginTop: 10 }}>
                        <SectionHeader icon="truck" title="Loading Details" count={contractData.loadings.length} />
                        {contractData.loadings && contractData.loadings.length > 0 ? (
                            contractData.loadings.map((item, index) => (
                                <View key={item.id || index} style={[styles.card, { marginTop: 5, borderWidth: 1, borderColor: COLORS.primary }]}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                        <Text style={{ ...FONTS.h6, color: COLORS.title }}>Loading #{index + 1}</Text>
                                        <View style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            backgroundColor: '#E0F2F1',
                                            paddingHorizontal: 12,
                                            paddingVertical: 4,
                                            borderRadius: 30,
                                        }}>
                                            <Text style={{ ...FONTS.fontxs, fontWeight: '700', color: COLORS.success }}>Completed</Text>
                                        </View>
                                    </View>
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                        <InfoRow label="Invoice ID" value={item.invoice_id || 'N/A'} icon="file-text" />
                                        <InfoRow label="Date of Loading" value={formatDate(item.date_of_loading)} icon="calendar" />
                                        <InfoRow label="Truck No" value={item.truck_no || 'N/A'} icon="truck" />
                                        <InfoRow label="Driver Name" value={item.driver_name || 'N/A'} icon="user" />
                                        <InfoRow label="Driver Mobile" value={item.driver_mobile_no || 'N/A'} icon="phone" />
                                        <InfoRow label="Loaded Quantity" value={item.loaded_quantity || 'N/A'} icon="package" />
                                        {item.previous_truck_numbers && (
                                            <InfoRow label="Previous Trucks" value={item.previous_truck_numbers} icon="truck" fullWidth />
                                        )}
                                    </View>
                                </View>
                            ))
                        ) : (
                            <View style={[styles.card, { marginTop: 5 }]}>
                                <Text style={{ ...FONTS.font, color: COLORS.textLight, textAlign: 'center', fontStyle: 'italic' }}>
                                    No loading data available
                                </Text>
                            </View>
                        )}
                    </View>
                )}


                {/* --- CONTRACT DATA SECTIONS --- */}

                {/* Basic Information */}
                {(activeTab === 'Overview') && (
                    <View style={styles.card}>
                        <SectionHeader icon="info" title="Contract Basic Info" />
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                            <InfoRow label="Contract Number" value={contractData.basicInfo.contractNumber} icon="file-text" />
                            <InfoRow label="Broker For" value={contractData.basicInfo.brokerFor} icon="users" />
                            <InfoRow label="Transportation" value={contractData.basicInfo.transportation} icon="truck" />
                            <InfoRow label="Incoterm" value={contractData.basicInfo.incoterm} icon="file" />
                            <InfoRow label="Entity" value={contractData.basicInfo.entity} icon="briefcase" fullWidth />
                        </View>
                    </View>
                )}

                {/* Parties Information */}
                {(activeTab === 'Overview' || activeTab === 'Parties') && (
                    <View style={styles.card}>
                        <SectionHeader icon="users" title="Parties Information" />
                        {/* Seller Section */}
                        <View style={{ backgroundColor: '#F0F9FF', padding: 12, borderRadius: 8, marginBottom: 15 }}>
                            <Text style={{ ...FONTS.font, fontWeight: '700', color: '#0070BA', marginBottom: 10 }}>Seller Details</Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Seller Name" value={contractData.parties.seller.name} fullWidth />
                                <InfoRow label="Representative" value={contractData.parties.seller.rep} />
                                <InfoRow label="Broker" value={contractData.parties.seller.broker} />
                                <InfoRow label="Broker Rep" value={contractData.parties.seller.brokerRep} fullWidth />
                            </View>
                        </View>
                        {/* Buyer Section */}
                        <View style={{ backgroundColor: '#F0F9FF', padding: 12, borderRadius: 8 }}>
                            <Text style={{ ...FONTS.font, fontWeight: '700', color: '#0070BA', marginBottom: 10 }}>Buyer Details</Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Buyer Name" value={contractData.parties.buyer.name} fullWidth />
                                <InfoRow label="Representative" value={contractData.parties.buyer.rep} />
                                <InfoRow label="Broker" value={contractData.parties.buyer.broker} />
                                <InfoRow label="Broker Rep" value={contractData.parties.buyer.brokerRep} fullWidth />
                            </View>
                        </View>
                    </View>
                )}

                {/* Delivery Information */}
                {(activeTab === 'Overview' || activeTab === 'Delivery') && (
                    <View style={styles.card}>
                        <SectionHeader icon="map-pin" title="Delivery Information" />
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                            <InfoRow label="Origin" value={contractData.delivery.origin} icon="map-pin" />
                            <InfoRow label="Destination" value={contractData.delivery.destination} icon="map-pin" />
                            <InfoRow label="Delivery Basis" value={contractData.delivery.deliveryBasis} icon="truck" />
                            <InfoRow label="Delivery Period" value={contractData.delivery.period} icon="calendar" fullWidth />
                            <InfoRow label="Final Quantity/Quality At" value={contractData.delivery.finalQuantity} icon="check-square" fullWidth />
                        </View>
                    </View>
                )}

                {/* Payment Terms */}
                {(activeTab === 'Overview' || activeTab === 'Payment') && (
                    <View style={styles.card}>
                        <SectionHeader icon="credit-card" title="Payment Terms" />
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                            <InfoRow label="Payment Term" value={contractData.payment.term} fullWidth />
                            <InfoRow label="Free Time" value={contractData.payment.freeTime} icon="clock" />
                            <InfoRow label="Demurrage" value={contractData.payment.demurrage} icon="alert-circle" />
                        </View>
                    </View>
                )}

                {/* Commodity Details */}
                {(activeTab === 'Overview' || activeTab === 'Commodity') && (
                    <View style={{ marginTop: 10 }}>
                        <SectionHeader icon="box" title="Commodity Details" count={contractData.commodities.length} />
                        {contractData.commodities && contractData.commodities.length > 0 ? (
                            contractData.commodities.map((item, index) => (
                                <View key={item.id || index} style={[styles.card, { marginTop: 5, borderWidth: 1, borderColor: COLORS.primary }]}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                        <Text style={{ ...FONTS.h6, color: COLORS.title }}>Commodity #{index + 1}</Text>
                                        <View style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            backgroundColor: COLORS.white,
                                            paddingRight: 12,
                                            paddingLeft: 6,
                                            paddingVertical: 4,
                                            borderRadius: 30,
                                            borderWidth: 1,
                                            borderColor: '#eee',
                                            ...GlobalStyleSheet.shadow,
                                            elevation: 2
                                        }}>
                                            {item.image && (
                                                <Image
                                                    source={{ uri: item.image }}
                                                    style={{ width: 32, height: 32, borderRadius: 16, marginRight: 8, backgroundColor: '#f0f0f0' }}
                                                />
                                            )}
                                            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }}>
                                                {item.commodity_name || item.name || 'N/A'}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                        <InfoRow label="Subcategory" value={item.commodity_subcategory || item.subcategory || 'N/A'} />
                                        <InfoRow label="Variety" value={item.commodity_variety || item.variety || 'N/A'} />
                                        <InfoRow 
                                            label="Price" 
                                            value={item.price ? `${item.price} per ${item.price_unit || 'Unit'}` : item.price || 'N/A'} 
                                            fullWidth 
                                        />
                                        <InfoRow 
                                            label="Quantity" 
                                            value={item.quantity ? `${item.quantity} ${item.quantity_unit || ''}` : item.quantity || 'N/A'} 
                                        />
                                        <InfoRow label="Tolerance" value={item.tolerance ? `${item.tolerance}%` : item.tolerance || 'N/A'} />
                                    </View>
                                </View>
                            ))
                        ) : (
                            <View style={[styles.card, { marginTop: 5 }]}>
                                <Text style={{ ...FONTS.font, color: COLORS.textLight, textAlign: 'center', fontStyle: 'italic' }}>
                                    No commodity details available
                                </Text>
                            </View>
                        )}
                    </View>
                )}

            </ScrollView>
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

export default LoadingDetails;
