import React, { useState, useRef } from 'react';
import { ScrollView, Text, View, TouchableOpacity, TextInput, ActivityIndicator, Modal, TouchableWithoutFeedback, Animated, Dimensions, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import axiosInstance from '../../services/api/axiosInstance';

const { width } = Dimensions.get('window');

const DetailItem = ({ label, value, fullWidth = false }) => {
    return (
        <View style={{ marginBottom: 16, width: fullWidth ? '100%' : '48%', zIndex: 1 }}>
            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4, opacity: 0.7 }}>{label}</Text>
            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{value}</Text>
        </View>
    );
};

const AllBilty = () => {
    const [searchText, setSearchText] = useState('');
    const [expandedCardId, setExpandedCardId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [contractsList, setContractsList] = useState([]);
    const [biltiesMap, setBiltiesMap] = useState({});
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedBilty, setSelectedBilty] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    const openModal = (bilty) => {
        setSelectedBilty(bilty);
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
            setSelectedBilty(null);
        });
    };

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

    const fetchContracts = () => {
        setIsLoading(true);
        console.log('--- [Bilty Management Screen Request URL] ---: https://tradesetu.com/apiv4/api/contract/details/all');
        axiosInstance.get('/contract/details/all')
            .then(res => {
                const list = res.data?.data || res.data || [];
                console.log('--- [Bilty Management Screen Response Payload] ---:', JSON.stringify(list, null, 2));
                setContractsList(Array.isArray(list) ? list : []);
                setIsLoading(false);
            })
            .catch(err => {
                console.log('--- [Bilty Management Screen Fetch Failed] ---:', err);
                setIsLoading(false);
            });
    };

    React.useEffect(() => {
        fetchContracts();
    }, []);

    const toggleExpand = (id) => {
        if (expandedCardId === id) {
            setExpandedCardId(null);
        } else {
            setExpandedCardId(id);
            // Fetch bilties for this contract if not already loaded
            if (!biltiesMap[id]) {
                console.log(`--- [Bilty Management Screen Request URL for Bilties] ---: https://tradesetu.com/apiv4/api/bilty-proxy/view-by-contract/${id}`);
                axiosInstance.get(`/bilty-proxy/view-by-contract/${id}`)
                    .then(res => {
                        const bilties = res.data?.data?.data || res.data?.data || [];
                        console.log(`--- [Bilty Management Screen Bilties Response for Contract ID ${id}] ---:`, JSON.stringify(bilties, null, 2));
                        setBiltiesMap(prev => ({
                            ...prev,
                            [id]: Array.isArray(bilties) ? bilties : []
                        }));
                    })
                    .catch(err => {
                        console.log(`--- [Bilty Management Screen Bilties Fetch Failed for Contract ID ${id}] ---:`, err);
                        setBiltiesMap(prev => ({
                            ...prev,
                            [id]: []
                        }));
                    });
            }
        }
    };

    // Map dynamic contracts from API
    const contracts = (contractsList || []).map(contract => {
        const contractNo = contract.contract_number || contract.contract_no || contract.id || 'N/A';
        const buyerName = contract.buyer_name || contract.buyer || 'N/A';
        const sellerName = contract.seller_name || contract.seller || 'N/A';
        const biltiesRaw = biltiesMap[contract.id] || [];

        const bilties = biltiesRaw.map(b => ({
            id: b.bilty_number || b.id || 'N/A',
            date: formatDate(b.bilty_date || b.createdAt),
            status: b.transporter_approved ? 'Approved' : 'Pending',
            truck: b.truck_number || 'N/A',
            driver: b.driver_name || 'N/A',
            route: (b.origin && b.destination) ? `${b.origin} → ${b.destination}` : 'N/A',
            freight: b.total_freight ? `₹${b.total_freight}` : 'N/A',
            goodsType: b.goods_type || b.consignment_details || b.goods_name || 'N/A',
            weight: b.weight || b.quantity || 'N/A',
            remarks: b.remarks || 'N/A',
            origin: b.origin || 'N/A',
            destination: b.destination || 'N/A'
        }));

        return {
            id: contract.id,
            contractNumber: contractNo,
            seller: sellerName,
            buyer: buyerName,
            status: contract.status || 'Active',
            bilties: bilties
        };
    });

    const filteredContracts = contracts.filter(item =>
        item.contractNumber.toLowerCase().includes(searchText.toLowerCase()) ||
        item.seller.toLowerCase().includes(searchText.toLowerCase()) ||
        item.buyer.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Bilty Management'}
            />

            {isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 15, opacity: 0.6 }}>Loading contracts...</Text>
                </View>
            ) : (
                <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
                    <View style={GlobalStyleSheet.container}>

                        {/* Search Bar */}
                        <View style={{
                            marginVertical: 18,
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
                            shadowOpacity: 0.05,
                            shadowRadius: 6,
                            elevation: 3
                        }}>
                            <Feather name="search" size={20} color={COLORS.primary} />
                            <TextInput
                                style={{ ...FONTS.font, flex: 1, marginLeft: 12, color: COLORS.title, fontWeight: '500' }}
                                placeholder="Search by Contract, Seller or Buyer..."
                                placeholderTextColor={COLORS.label}
                                value={searchText}
                                onChangeText={setSearchText}
                            />
                        </View>

                        {filteredContracts.length === 0 ? (
                            <View style={{ padding: 40, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: '#EAEAEA' }}>
                                <Feather name="inbox" size={48} color={COLORS.primary} style={{ opacity: 0.4, marginBottom: 15 }} />
                                <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16 }}>No Contracts Found</Text>
                                <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginTop: 4 }}>Try tweaking your search term above</Text>
                            </View>
                        ) : (
                            filteredContracts.map((contract) => {
                                const isExpanded = expandedCardId === contract.id;
                                const isStatusActive = contract.status === 'Active' || contract.status === 'active';
                                const themeAccentColor = isStatusActive ? COLORS.primary : COLORS.secondary;
                                const badgeBg = isStatusActive ? COLORS.primaryLight : '#F2E8F0';

                                return (
                                    <View key={contract.id} style={{
                                        backgroundColor: COLORS.white,
                                        borderRadius: 20,
                                        marginBottom: 18,
                                        shadowColor: COLORS.primary,
                                        shadowOffset: { width: 0, height: 6 },
                                        shadowOpacity: isExpanded ? 0.08 : 0.03,
                                        shadowRadius: 10,
                                        elevation: isExpanded ? 6 : 3,
                                        borderWidth: 1.5,
                                        borderColor: isExpanded ? COLORS.primaryLight : '#F0EAF0',
                                        overflow: 'hidden'
                                    }}>
                                        {/* Card Header (Always visible) */}
                                        <TouchableOpacity
                                            activeOpacity={0.9}
                                            onPress={() => toggleExpand(contract.id)}
                                            style={{ padding: 18 }}
                                        >
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 10 }}>
                                                    <View style={{
                                                        width: 40,
                                                        height: 40,
                                                        borderRadius: 10,
                                                        backgroundColor: badgeBg,
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                        marginRight: 12
                                                    }}>
                                                        <Feather name="file-text" size={20} color={themeAccentColor} />
                                                    </View>
                                                    <View style={{ flex: 1 }}>
                                                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16 }} numberOfLines={1}>
                                                            {contract.contractNumber}
                                                        </Text>
                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginTop: 1 }}>ID #{contract.id}</Text>
                                                    </View>
                                                </View>

                                                <View style={{ backgroundColor: badgeBg, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: themeAccentColor, fontWeight: '700', textTransform: 'capitalize', fontSize: 11 }}>
                                                        {contract.status}
                                                    </Text>
                                                </View>
                                            </View>

                                            {/* Visual Logistics Pathway (Consignor -> Consignee) */}
                                            <View style={{
                                                backgroundColor: '#FCFAF9',
                                                borderRadius: 14,
                                                padding: 14,
                                                borderWidth: 1,
                                                borderColor: '#F5EFF3',
                                                marginVertical: 4
                                            }}>
                                                {/* Seller / Consignor */}
                                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                                    <View style={{
                                                        width: 26,
                                                        height: 26,
                                                        borderRadius: 13,
                                                        backgroundColor: 'rgba(24, 191, 41, 0.1)',
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                        marginRight: 10
                                                    }}>
                                                        <Feather name="arrow-up-right" size={14} color={COLORS.success} />
                                                    </View>
                                                    <View style={{ flex: 1 }}>
                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 10, textTransform: 'uppercase', fontWeight: '700', letterSpacing: 0.5 }}>Consignor (Seller)</Text>
                                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, fontSize: 14 }} numberOfLines={1}>{contract.seller}</Text>
                                                    </View>
                                                </View>

                                                {/* Custom Dashed Line Connector */}
                                                <View style={{
                                                    position: 'absolute',
                                                    left: 26,
                                                    top: 36,
                                                    height: 18,
                                                    width: 1.5,
                                                    borderStyle: 'dashed',
                                                    borderWidth: 1,
                                                    borderColor: '#D8C6D6'
                                                }} />

                                                {/* Buyer / Consignee */}
                                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                    <View style={{
                                                        width: 26,
                                                        height: 26,
                                                        borderRadius: 13,
                                                        backgroundColor: 'rgba(225, 35, 68, 0.1)',
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                        marginRight: 10
                                                    }}>
                                                        <Feather name="arrow-down-left" size={14} color={COLORS.danger} />
                                                    </View>
                                                    <View style={{ flex: 1 }}>
                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 10, textTransform: 'uppercase', fontWeight: '700', letterSpacing: 0.5 }}>Consignee (Buyer)</Text>
                                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, fontSize: 14 }} numberOfLines={1}>{contract.buyer}</Text>
                                                    </View>
                                                </View>
                                            </View>

                                            {/* Bottom Info Bar */}
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#F2EAF2' }}>
                                                <View style={{ backgroundColor: COLORS.primaryLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 }}>
                                                    <Text style={{ ...FONTS.fontSm, color: COLORS.primary, fontWeight: '700' }}>
                                                        <Feather name="layers" size={12} />  {contract.bilties.length} {contract.bilties.length === 1 ? 'Bilty' : 'Bilties'}
                                                    </Text>
                                                </View>
                                                <View style={{
                                                    backgroundColor: isExpanded ? COLORS.primary : '#F4EFF4',
                                                    width: 32,
                                                    height: 32,
                                                    borderRadius: 16,
                                                    justifyContent: 'center',
                                                    alignItems: 'center',
                                                    shadowColor: COLORS.primary,
                                                    shadowOffset: { width: 0, height: 2 },
                                                    shadowOpacity: isExpanded ? 0.2 : 0,
                                                    shadowRadius: 3,
                                                    elevation: isExpanded ? 2 : 0
                                                }}>
                                                    <Feather name={isExpanded ? "chevron-up" : "chevron-down"} size={18} color={isExpanded ? COLORS.white : COLORS.text} />
                                                </View>
                                            </View>
                                        </TouchableOpacity>

                                        {/* Expanded Content */}
                                        {isExpanded && (
                                            <View style={{ paddingHorizontal: 18, paddingBottom: 18, paddingTop: 4 }}>

                                                {/* Divider */}
                                                <View style={{ height: 1.5, backgroundColor: '#F2EAF2', marginBottom: 16 }} />

                                                {contract.bilties.length === 0 ? (
                                                    <View style={{ padding: 24, alignItems: 'center', backgroundColor: '#FAF7FA', borderRadius: 16, borderWidth: 1, borderColor: '#F2EAF2' }}>
                                                        <Feather name="file" size={32} color={COLORS.primary} style={{ opacity: 0.4, marginBottom: 10 }} />
                                                        <Text style={{ ...FONTS.fontSm, color: COLORS.text, fontWeight: '600' }}>No bilties found for this contract</Text>
                                                    </View>
                                                ) : (
                                                    contract.bilties.map((bilty, index) => (
                                                        <View key={index} style={{
                                                            backgroundColor: COLORS.white,
                                                            borderRadius: 16,
                                                            marginBottom: index === contract.bilties.length - 1 ? 0 : 14,
                                                            borderWidth: 1.5,
                                                            borderColor: '#F3ECF3',
                                                            padding: 16,
                                                            shadowColor: COLORS.primary,
                                                            shadowOffset: { width: 0, height: 4 },
                                                            shadowOpacity: 0.03,
                                                            shadowRadius: 4,
                                                            elevation: 2
                                                        }}>
                                                            {/* Bilty Ticket Header */}
                                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                                                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
                                                                    <View style={{
                                                                        width: 36,
                                                                        height: 36,
                                                                        borderRadius: 8,
                                                                        backgroundColor: '#FFF0F5',
                                                                        justifyContent: 'center',
                                                                        alignItems: 'center',
                                                                        marginRight: 10
                                                                    }}>
                                                                        <Feather name="hash" size={16} color={COLORS.primary} />
                                                                    </View>
                                                                    <View style={{ flex: 1 }}>
                                                                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }} numberOfLines={1}>{bilty.id}</Text>
                                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginTop: 1 }}>{bilty.date}</Text>
                                                                    </View>
                                                                </View>
                                                                <View style={{
                                                                    backgroundColor: bilty.status === 'Approved' ? '#E6F7ED' : '#FFF7E6',
                                                                    paddingHorizontal: 10,
                                                                    paddingVertical: 5,
                                                                    borderRadius: 10,
                                                                    borderWidth: 1,
                                                                    borderColor: bilty.status === 'Approved' ? '#bbf7d0' : '#FFEDB8'
                                                                }}>
                                                                    <Text style={{ ...FONTS.fontXs, color: bilty.status === 'Approved' ? '#00BA88' : '#FFB020', fontWeight: '700', textTransform: 'uppercase', fontSize: 10 }}>
                                                                        {bilty.status}
                                                                    </Text>
                                                                </View>
                                                            </View>

                                                            {/* Ticket Separator */}
                                                            <View style={{
                                                                height: 1,
                                                                borderStyle: 'dashed',
                                                                borderWidth: 0.8,
                                                                borderColor: '#E8DCE6',
                                                                marginBottom: 12,
                                                                marginHorizontal: -4
                                                            }} />

                                                            {/* Details Grid (Highly stylized details) */}
                                                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                                                                <View style={{ width: '47%' }}>
                                                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                                                                        <Feather name="truck" size={12} color={COLORS.primary} style={{ marginRight: 4 }} />
                                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Truck No.</Text>
                                                                    </View>
                                                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, fontSize: 13 }}>{bilty.truck}</Text>
                                                                </View>
                                                                <View style={{ width: '47%', alignItems: 'flex-end' }}>
                                                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                                                                        <Feather name="user" size={12} color={COLORS.primary} style={{ marginRight: 4 }} />
                                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Driver Name</Text>
                                                                    </View>
                                                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, fontSize: 13 }}>{bilty.driver}</Text>
                                                                </View>
                                                                <View style={{ width: '47%', marginTop: 2 }}>
                                                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                                                                        <Feather name="navigation" size={12} color={COLORS.primary} style={{ marginRight: 4 }} />
                                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Route Path</Text>
                                                                    </View>
                                                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, fontSize: 13 }} numberOfLines={1}>{bilty.route}</Text>
                                                                </View>
                                                                <View style={{ width: '47%', alignItems: 'flex-end', marginTop: 2 }}>
                                                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                                                                        <Feather name="dollar-sign" size={12} color={COLORS.primary} style={{ marginRight: 2 }} />
                                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Freight Total</Text>
                                                                    </View>
                                                                    <Text style={{ ...FONTS.font, fontWeight: '800', color: COLORS.primary, fontSize: 14 }}>{bilty.freight}</Text>
                                                                </View>
                                                            </View>

                                                            {/* Pill Actions */}
                                                            <View style={{ flexDirection: 'row', gap: 12 }}>
                                                                <TouchableOpacity
                                                                    activeOpacity={0.8}
                                                                    onPress={() => openModal(bilty)}
                                                                    style={{
                                                                        flex: 1,
                                                                        borderWidth: 1.5,
                                                                        borderColor: COLORS.primary,
                                                                        paddingVertical: 10,
                                                                        borderRadius: 20,
                                                                        flexDirection: 'row',
                                                                        justifyContent: 'center',
                                                                        alignItems: 'center',
                                                                        gap: 6
                                                                    }}
                                                                >
                                                                    <Feather name="eye" size={14} color={COLORS.primary} />
                                                                    <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.primary }}>View Bilty</Text>
                                                                </TouchableOpacity>
                                                                <TouchableOpacity style={{
                                                                    flex: 1,
                                                                    backgroundColor: COLORS.primary,
                                                                    paddingVertical: 10,
                                                                    borderRadius: 20,
                                                                    flexDirection: 'row',
                                                                    justifyContent: 'center',
                                                                    alignItems: 'center',
                                                                    gap: 6,
                                                                    shadowColor: COLORS.primary,
                                                                    shadowOffset: { width: 0, height: 4 },
                                                                    shadowOpacity: 0.2,
                                                                    shadowRadius: 4,
                                                                    elevation: 3
                                                                }}>
                                                                    <Feather name="download" size={14} color={COLORS.white} />
                                                                    <Text style={{ ...FONTS.fontSm, fontWeight: '700', color: COLORS.white }}>Download</Text>
                                                                </TouchableOpacity>
                                                            </View>

                                                        </View>
                                                    ))
                                                )}
                                            </View>
                                        )}
                                    </View>
                                );
                            })
                        )}

                    </View>
                </ScrollView>
            )}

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
                        shadowOffset: {
                            width: 0,
                            height: 10,
                        },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                    }}>
                        {selectedBilty && (
                            <View>
                                {/* Modal Header */}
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
                                            <Feather name="file-text" size={26} color={COLORS.primary} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18 }} numberOfLines={1}>
                                                {selectedBilty.id}
                                            </Text>
                                            <View style={{
                                                backgroundColor: selectedBilty.status === 'Approved' ? '#E6F7ED' : '#FFF7E6',
                                                paddingHorizontal: 8,
                                                paddingVertical: 3,
                                                borderRadius: 8,
                                                alignSelf: 'flex-start',
                                                marginTop: 4,
                                                borderWidth: 1,
                                                borderColor: selectedBilty.status === 'Approved' ? '#bbf7d0' : '#FFEDB8'
                                            }}>
                                                <Text style={{ ...FONTS.fontXs, color: selectedBilty.status === 'Approved' ? '#00BA88' : '#FFB020', fontWeight: '700', textTransform: 'uppercase', fontSize: 9 }}>
                                                    {selectedBilty.status}
                                                </Text>
                                            </View>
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
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 10 }}>
                                    <DetailItem
                                        label="Bilty Date"
                                        value={selectedBilty.date}
                                    />
                                    <DetailItem
                                        label="Freight Amount"
                                        value={selectedBilty.freight}
                                    />
                                    <DetailItem
                                        label="Truck Number"
                                        value={selectedBilty.truck}
                                    />
                                    <DetailItem
                                        label="Driver Name"
                                        value={selectedBilty.driver}
                                    />
                                    <DetailItem
                                        label="Origin"
                                        value={selectedBilty.origin}
                                    />
                                    <DetailItem
                                        label="Destination"
                                        value={selectedBilty.destination}
                                    />
                                    <DetailItem
                                        label="Goods Details"
                                        value={selectedBilty.goodsType}
                                        fullWidth
                                    />
                                    <DetailItem
                                        label="Weight / Quantity"
                                        value={selectedBilty.weight}
                                    />
                                    <DetailItem
                                        label="Remarks"
                                        value={selectedBilty.remarks}
                                        fullWidth
                                    />
                                </View>

                                {/* Actions */}
                                <View style={{ marginTop: 10 }}>
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        style={{
                                            backgroundColor: COLORS.primary,
                                            borderRadius: 14,
                                            paddingVertical: 14,
                                            alignItems: 'center',
                                            flexDirection: 'row',
                                            justifyContent: 'center',
                                            gap: 8,
                                            shadowColor: COLORS.primary,
                                            shadowOffset: { width: 0, height: 4 },
                                            shadowOpacity: 0.3,
                                            shadowRadius: 5,
                                            elevation: 5,
                                        }}
                                        onPress={closeModal}
                                    >
                                        <Feather name="check" size={18} color={COLORS.white} />
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Close Details</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                    </Animated.View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = {};

export default AllBilty;

