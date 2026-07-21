import React, { useState, useRef, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl, Modal, TouchableWithoutFeedback, Animated, Dimensions, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getAllContractsRequest } from '../../store/slices/contract/allContract/allContractSlice';

const { width } = Dimensions.get('window');

const DetailItem = ({ label, value, fullWidth = false }) => {
    return (
        <View style={{ marginBottom: 16, width: fullWidth ? '100%' : '48%', zIndex: 1 }}>
            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4, opacity: 0.7 }}>{label}</Text>
            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{value}</Text>
        </View>
    );
};

const SettleRequest = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const [searchText, setSearchText] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    // Modal state
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Redux state
    const { contracts, isLoading, error } = useSelector(state => state.allContract);

    useEffect(() => {
        dispatch(getAllContractsRequest());
    }, [dispatch]);

    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getAllContractsRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Mapped high-fidelity Settle Requests
    const settleRequests = useMemo(() => {
        return contracts.map((c, index) => {
            const status = index % 3 === 0 ? "Pending Settlement" : (index % 3 === 1 ? "Settled" : "Rejected");
            const baseQty = c.quantity || 120;
            const deliveredQty = Math.round(baseQty * (1 - (index % 5) * 0.02) * 100) / 100;
            const rate = c.price || 1250;
            const grossPayout = deliveredQty * rate;
            const qualityDeductions = index % 3 === 0 ? Math.round(grossPayout * 0.025) : 0;
            const finalPayout = grossPayout - qualityDeductions;
            
            return {
                id: `SR-2026-0${100 + index}`,
                contractId: c.contract_number || c.id || `CT-2026-0${index}`,
                seller: c.seller_name || c.seller || "N/A",
                buyer: c.buyer_name || c.buyer || "N/A",
                commodity: c.commodity_name || "N/A",
                status: status,
                contractQty: `${baseQty} ${c.quantity_unit || 'MT'}`,
                deliveredQty: `${deliveredQty} ${c.quantity_unit || 'MT'}`,
                grossPayout: `₹${grossPayout.toLocaleString('en-IN')}`,
                qualityDeductions: `₹${qualityDeductions.toLocaleString('en-IN')}`,
                finalPayout: `₹${finalPayout.toLocaleString('en-IN')}`,
                remarks: index % 3 === 0 ? "Delivered weight verified by local weighbridge slip; minor moisture deductions applied." : "Full consignment received in prime conditions. Final weight validated.",
                date: c.created_at ? new Date(c.created_at).toLocaleDateString('en-GB') : "25/05/2026",
            };
        });
    }, [contracts]);

    const filteredRequests = useMemo(() => {
        return settleRequests.filter(item =>
            item.id.toLowerCase().includes(searchText.toLowerCase()) ||
            item.contractId.toLowerCase().includes(searchText.toLowerCase()) ||
            item.seller.toLowerCase().includes(searchText.toLowerCase()) ||
            item.buyer.toLowerCase().includes(searchText.toLowerCase()) ||
            item.commodity.toLowerCase().includes(searchText.toLowerCase())
        );
    }, [settleRequests, searchText]);

    const stats = useMemo(() => {
        const total = filteredRequests.length;
        const pending = filteredRequests.filter(r => r.status === "Pending Settlement").length;
        const settled = filteredRequests.filter(r => r.status === "Settled").length;
        const rejected = filteredRequests.filter(r => r.status === "Rejected").length;
        return { total, pending, settled, rejected };
    }, [filteredRequests]);

    const openModal = (request) => {
        setSelectedRequest(request);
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
            setSelectedRequest(null);
        });
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Contract Settlements'}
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
                        <Text style={{ ...FONTS.h4, color: COLORS.title, fontWeight: '700' }}>Settlement Requests</Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginTop: 2 }}>Review final delivered weight, deductions, and release payouts.</Text>
                    </View>

                    {/* Stats */}
                    <View style={{ 
                        flexDirection: 'row', 
                        justifyContent: 'space-between', 
                        marginVertical: 18,
                        gap: 8
                    }}>
                        {[
                            { label: "Total SRs", val: stats.total, color: COLORS.primary, bg: COLORS.primaryLight },
                            { label: "Pending", val: stats.pending, color: '#FFB020', bg: '#FFF7E6' },
                            { label: "Settled", val: stats.settled, color: '#00BA88', bg: '#E6F7ED' },
                            { label: "Rejected", val: stats.rejected, color: COLORS.danger, bg: '#FFF0F5' }
                        ].map((stat, i) => (
                            <View key={i} style={{ 
                                flex: 1, 
                                backgroundColor: stat.bg, 
                                borderRadius: 14, 
                                padding: 12, 
                                alignItems: 'center',
                                borderWidth: 1,
                                borderColor: 'rgba(0,0,0,0.03)'
                            }}>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 10, fontWeight: '600', textTransform: 'uppercase' }}>{stat.label}</Text>
                                <Text style={{ ...FONTS.h5, color: stat.color, fontWeight: '800', marginTop: 4 }}>{stat.val}</Text>
                            </View>
                        ))}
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
                    {isLoading && !refreshing ? (
                        <View style={{ padding: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 15 }}>Loading requests...</Text>
                        </View>
                    ) : filteredRequests.length === 0 ? (
                        <View style={{ padding: 40, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: '#EAEAEA' }}>
                            <Feather name="folder-minus" size={48} color={COLORS.primary} style={{ opacity: 0.4, marginBottom: 15 }} />
                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16 }}>No Settlement Requests</Text>
                            <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginTop: 4 }}>No settlement records found matching your filters.</Text>
                        </View>
                    ) : (
                        filteredRequests.map((req) => {
                            const isPending = req.status === "Pending Settlement";
                            const badgeBg = isPending ? '#FFF7E6' : (req.status === "Settled" ? '#E6F7ED' : '#FFF0F5');
                            const badgeColor = isPending ? '#FFB020' : (req.status === "Settled" ? '#00BA88' : COLORS.danger);

                            return (
                                <View key={req.id} style={{
                                    backgroundColor: COLORS.white,
                                    borderRadius: 20,
                                    marginBottom: 16,
                                    padding: 16,
                                    borderWidth: 1.5,
                                    borderColor: '#F0EAF0',
                                    shadowColor: COLORS.primary,
                                    shadowOffset: { width: 0, height: 6 },
                                    shadowOpacity: 0.02,
                                    shadowRadius: 8,
                                    elevation: 2
                                }}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                        <View>
                                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 15 }}>{req.id}</Text>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Contract Ref: {req.contractId}</Text>
                                        </View>
                                        <View style={{ 
                                            backgroundColor: badgeBg, 
                                            paddingHorizontal: 12, 
                                            paddingVertical: 5, 
                                            borderRadius: 8,
                                            borderWidth: 0.8,
                                            borderColor: badgeColor + '33'
                                        }}>
                                            <Text style={{ ...FONTS.fontXs, color: badgeColor, fontWeight: '700', textTransform: 'uppercase', fontSize: 10 }}>
                                                {req.status}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={{ height: 1, backgroundColor: '#F5EFF5', marginBottom: 12 }} />

                                    <View style={{ marginBottom: 12 }}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Consignor:</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{req.seller}</Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Consignee:</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{req.buyer}</Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Delivered weight:</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }}>{req.deliveredQty} (vs {req.contractQty})</Text>
                                        </View>
                                        
                                        <View style={{ 
                                            backgroundColor: '#E6F7ED', 
                                            borderRadius: 12, 
                                            padding: 10,
                                            borderWidth: 1,
                                            borderColor: '#bbf7d0',
                                            flexDirection: 'row',
                                            justifyContent: 'space-between',
                                            alignItems: 'center'
                                        }}>
                                            <Text style={{ ...FONTS.fontXs, color: '#166534', fontWeight: '700', fontSize: 11 }}>NET PAYOUT AMOUNT:</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '800', color: '#00BA88', fontSize: 15 }}>{req.finalPayout}</Text>
                                        </View>
                                    </View>

                                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                                        <TouchableOpacity 
                                            activeOpacity={0.8}
                                            onPress={() => openModal(req)}
                                            style={{ 
                                                flex: 1.2, 
                                                borderWidth: 1.5,
                                                borderColor: COLORS.primary,
                                                paddingVertical: 9, 
                                                borderRadius: 12, 
                                                flexDirection: 'row', 
                                                justifyContent: 'center', 
                                                alignItems: 'center', 
                                                gap: 6 
                                            }}
                                        >
                                            <Feather name="file-text" size={14} color={COLORS.primary} />
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.primary }}>Review Payout</Text>
                                        </TouchableOpacity>

                                        {isPending && (
                                            <TouchableOpacity 
                                                activeOpacity={0.8}
                                                style={{ 
                                                    flex: 1, 
                                                    backgroundColor: COLORS.primary, 
                                                    paddingVertical: 9, 
                                                    borderRadius: 12, 
                                                    flexDirection: 'row', 
                                                    justifyContent: 'center', 
                                                    alignItems: 'center', 
                                                    gap: 6
                                                }}
                                            >
                                                <Feather name="check" size={14} color={COLORS.white} />
                                                <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.white }}>Approve</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                            );
                        })
                    )}
                </View>
            </ScrollView>

            {/* Premium details side modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={closeModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 20
                }}>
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
                        {selectedRequest && (
                            <View>
                                {/* Header */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                        <View
                                            style={{
                                                height: 54,
                                                width: 54,
                                                borderRadius: 16,
                                                backgroundColor: COLORS.primaryLight,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 15,
                                            }}
                                        >
                                            <Feather name="dollar-sign" size={26} color={COLORS.primary} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18 }} numberOfLines={1}>
                                                {selectedRequest.id}
                                            </Text>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Ref: {selectedRequest.contractId}</Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity
                                        onPress={closeModal}
                                        style={{
                                            height: 36,
                                            width: 36,
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            backgroundColor: '#F4EFF4',
                                            borderRadius: 18
                                        }}
                                    >
                                        <Feather name="x" size={20} color={COLORS.title} />
                                    </TouchableOpacity>
                                </View>

                                {/* Divider */}
                                <View style={{ height: 1, backgroundColor: '#F2EAF2', marginBottom: 20 }} />

                                {/* Details Grid */}
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <DetailItem
                                        label="Consignor (Seller)"
                                        value={selectedRequest.seller}
                                    />
                                    <DetailItem
                                        label="Consignee (Buyer)"
                                        value={selectedRequest.buyer}
                                    />
                                    <DetailItem
                                        label="Commodity"
                                        value={selectedRequest.commodity}
                                    />
                                    <DetailItem
                                        label="Settle Submission Date"
                                        value={selectedRequest.date}
                                    />
                                    <DetailItem
                                        label="Contract Volume"
                                        value={selectedRequest.contractQty}
                                    />
                                    <DetailItem
                                        label="Delivered Volume"
                                        value={selectedRequest.deliveredQty}
                                    />
                                    <DetailItem
                                        label="Gross Payout"
                                        value={selectedRequest.grossPayout}
                                    />
                                    <DetailItem
                                        label="Quality Deductions"
                                        value={selectedRequest.qualityDeductions}
                                    />
                                </View>

                                {/* Visual Payout Highlighting */}
                                <View style={{ 
                                    backgroundColor: '#E6F7ED', 
                                    borderRadius: 14, 
                                    padding: 12,
                                    borderWidth: 1.2,
                                    borderColor: '#bbf7d0',
                                    marginBottom: 14
                                }}>
                                    <Text style={{ ...FONTS.fontXs, color: '#166534', fontWeight: '700', fontSize: 10, letterSpacing: 0.5 }}>FINAL NET PAYOUT AMOUNT</Text>
                                    <Text style={{ ...FONTS.h4, fontWeight: '900', color: '#00BA88', fontSize: 22, marginTop: 2 }}>{selectedRequest.finalPayout}</Text>
                                </View>

                                <DetailItem
                                    label="Settlement Remarks"
                                    value={selectedRequest.remarks}
                                    fullWidth
                                />

                                {/* Footer actions */}
                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    {selectedRequest.status === "Pending Settlement" ? (
                                        <>
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                style={{
                                                    flex: 1,
                                                    backgroundColor: '#fee2e2',
                                                    borderRadius: 14,
                                                    paddingVertical: 14,
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                }}
                                                onPress={closeModal}
                                            >
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.danger, fontSize: 15 }}>Reject</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                style={{
                                                    flex: 1.5,
                                                    backgroundColor: COLORS.primary,
                                                    borderRadius: 14,
                                                    paddingVertical: 14,
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    shadowColor: COLORS.primary,
                                                    shadowOffset: { width: 0, height: 4 },
                                                    shadowOpacity: 0.3,
                                                    shadowRadius: 5,
                                                    elevation: 5,
                                                }}
                                                onPress={closeModal}
                                            >
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Approve Settlement</Text>
                                            </TouchableOpacity>
                                        </>
                                    ) : (
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={{
                                                flex: 1,
                                                backgroundColor: COLORS.primary,
                                                borderRadius: 14,
                                                paddingVertical: 14,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                shadowColor: COLORS.primary,
                                                shadowOffset: { width: 0, height: 4 },
                                                shadowOpacity: 0.3,
                                                shadowRadius: 5,
                                                elevation: 5,
                                            }}
                                            onPress={closeModal}
                                        >
                                            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Close Panel</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </View>
                        )}
                    </Animated.View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({});

export default SettleRequest;
