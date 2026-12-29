import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    Modal,
    TouchableWithoutFeedback,
    Animated,
    Dimensions,
    Easing,
    ActivityIndicator,
    RefreshControl,
    TextInput,
    Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from "react-native-vector-icons/Feather";
import CustomAlert from '../../components/Modal/CustomAlert';
import {
    fetchContractsWithLoadingRequest,
} from '../../store/slices/LoadingAndUnloading/loadingSlice';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getContractMyRoleRequest, resetContractDetails } from '../../store/slices/contract/contractDetails/contractDetailsSlice';
import { parseContractRolePermissions } from '../../services/contract/contractPermissions';

const { width } = Dimensions.get('window');

const AddLoading = ({ navigation }) => {
    const dispatch = useDispatch();

    // Redux state
    const { contracts, searchLoading } = useSelector((state) => state.loadingAndUnloading);
    const { myRole, myRoleLoading, myRoleError } = useSelector((state) => state.contractDetails);

    // --- View State ---
    const [refreshing, setRefreshing] = useState(false);
    const [contractSearchQuery, setContractSearchQuery] = useState('');

    // --- Action Modal State ---
    const [actionModalVisible, setActionModalVisible] = useState(false);
    const [customAlert, setCustomAlert] = useState({ visible: false, title: '', message: '', type: 'error' });
    const [selectedContract, setSelectedContract] = useState(null);
    const [pendingContract, setPendingContract] = useState(null);
    const [selectedAction, setSelectedAction] = useState('Update New Loading');
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Action Options
    const actionOptions = [
        "Update New Loading",
        "Add Documents in a Loading",
        "Update Change in Truck"
    ];

    // Fetch contracts on mount
    useEffect(() => {
        dispatch(fetchContractsWithLoadingRequest());
    }, [dispatch]);

    // --- Refresh Handler ---
    const handleRefresh = () => {
        setRefreshing(true);
        dispatch(fetchContractsWithLoadingRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // --- Filter contracts based on query ---
    const filteredContracts = useMemo(() => {
        const query = contractSearchQuery.toLowerCase().trim();
        if (!query) {
            return (contracts || []).filter(c => c.status && c.status.toLowerCase() === 'active');
        }

        return (contracts || []).filter(contract => {
            if (!contract.status || contract.status.toLowerCase() !== 'active') return false;

            const contractNo = (contract.contract_no || contract.contract_number || contract.id || '').toString().toLowerCase();
            const seller = (contract.seller_name || contract.seller || '').toLowerCase();
            const buyer = (contract.buyer_name || contract.buyer || '').toLowerCase();

            return contractNo.includes(query) || seller.includes(query) || buyer.includes(query);
        });
    }, [contracts, contractSearchQuery]);

    // --- Action Modal Handlers ---
    const openActionModal = (contract) => {
        setPendingContract(contract);
        dispatch(getContractMyRoleRequest(contract.id || contract.contract_id));
    };

    useEffect(() => {
        if (pendingContract && !myRoleLoading) {
            if (myRole) {
                const roleInfo = parseContractRolePermissions(myRole);
                if (roleInfo.canCreateLoading) {
                    setSelectedContract(pendingContract);
                    setSelectedAction('Update New Loading'); // Reset to default
                    setActionModalVisible(true);
                    Animated.timing(slideAnim, {
                        toValue: 0,
                        duration: 400,
                        useNativeDriver: true,
                        easing: Easing.out(Easing.ease),
                    }).start();
                } else {
                    setCustomAlert({
                        visible: true,
                        title: "Access Denied",
                        message: "Only Seller can perform loading operations!",
                        type: "error"
                    });
                }
                setPendingContract(null);
                dispatch(resetContractDetails());
            } else if (myRoleError) {
                setCustomAlert({
                    visible: true,
                    title: "Error",
                    message: typeof myRoleError === 'string' ? myRoleError : "Failed to verify contract permissions",
                    type: "error"
                });
                setPendingContract(null);
                dispatch(resetContractDetails());
            }
        }
    }, [myRole, myRoleLoading, myRoleError, pendingContract, dispatch, slideAnim]);

    const closeActionModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setActionModalVisible(false);
            setSelectedContract(null);
        });
    };

    const handleProceed = () => {
        closeActionModal();
        if (selectedAction === 'Update New Loading') {
            setTimeout(() => {
                navigation.navigate('UpdateNewLoading', { contract: selectedContract });
            }, 300);
        } else if (selectedAction === 'Add Documents in a Loading') {
            setTimeout(() => {
                navigation.navigate('AddDocumentsLoading', { contract: selectedContract });
            }, 300);
        } else if (selectedAction === 'Update Change in Truck') {
            setTimeout(() => {
                navigation.navigate('UpdateChangeInTruck', { contract: selectedContract });
            }, 300);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString('en-GB');
        } catch {
            return dateString;
        }
    };

    // --- Contract Card Render ---
    const renderContractCard = (contract) => {
        const contractNo = contract.contract_no || contract.contract_number || contract.id || 'N/A';
        const buyerName = contract.buyer_name || contract.buyer || 'N/A';
        const sellerName = contract.seller_name || contract.seller || 'N/A';
        
        const commodities = contract.commodityDetails || contract.commodity_details || [];
        const commodityName = commodities.map(c => c.commodity_name).join(', ') || contract.commodity_name || 'N/A';
        
        // Quantity calculation
        const totalQty = commodities.reduce((sum, c) => sum + (parseFloat(c.quantity) || 0), 0) || parseFloat(contract.quantity) || 0;
        const qtyUnit = commodities[0]?.quantity_unit || contract.quantity_unit || 'MT';
        
        // Invoices and Trips/Loadings count
        const invoices = contract.invoices || contract.invoice_details || [];
        const loadings = contract.loadings || contract.loading_details || [];
        const invoiceCount = invoices.length;
        const tripCount = loadings.length;

        // Progress Calculation
        const loadedSum = loadings.reduce((sum, l) => sum + (parseFloat(l.loaded_quantity) || 0), 0);
        
        let progressText = '';
        let progressColor = '#FF9800'; // Orange
        let progressBg = '#FFF7E6'; // Light Orange

        if (loadedSum === 0) {
            progressText = `No Loading (0/${totalQty} ${qtyUnit})`;
            progressColor = COLORS.label; 
            progressBg = '#F5F5F5'; 
        } else if (loadedSum >= totalQty) {
            progressText = `Fully Loaded (${loadedSum}/${totalQty} ${qtyUnit})`;
            progressColor = '#00BA88'; // Green
            progressBg = '#E0F5F1'; 
        } else {
            progressText = `In Progress (${loadedSum}/${totalQty} ${qtyUnit})`;
            progressColor = '#5388D8'; // Blue
            progressBg = '#E6F2F7'; 
        }

        const date = contract.createdAt ? formatDate(contract.createdAt) : (contract.created_at ? formatDate(contract.created_at) : 'N/A');

        return (
            <View 
                key={contract.id} 
                style={{
                    backgroundColor: COLORS.white,
                    borderRadius: SIZES.radius,
                    padding: 16,
                    marginBottom: 16,
                    borderWidth: 1,
                    borderColor: COLORS.borderColor,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.05,
                    shadowRadius: 5,
                    elevation: 3,
                }}
            >
                {/* Header: Contract No & Date */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <View style={{
                            height: 40,
                            width: 40,
                            borderRadius: 10,
                            backgroundColor: '#E0F5F1',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <Feather name="file-text" size={20} color="#00BA88" />
                        </View>
                        <View>
                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{contractNo}</Text>
                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 11 }}>Date: {date}</Text>
                        </View>
                    </View>
                    <View style={{
                        backgroundColor: '#E0F5F1',
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: 6
                    }}>
                        <Text style={{
                            ...FONTS.fontXs,
                            fontWeight: '700',
                            color: '#00BA88',
                            fontSize: 10
                        }}>
                            ACTIVE
                        </Text>
                    </View>
                </View>

                {/* Seller & Buyer Flow */}
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', padding: 8, borderRadius: 8, marginBottom: 12 }}>
                    <View style={{ flex: 1 }}>
                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 9, fontWeight: '700' }}>SELLER</Text>
                        <Text numberOfLines={1} style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 12 }}>{sellerName}</Text>
                    </View>
                    <Feather name="arrow-right" size={14} color={COLORS.text} style={{ marginHorizontal: 8 }} />
                    <View style={{ flex: 1 }}>
                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 9, fontWeight: '700' }}>BUYER</Text>
                        <Text numberOfLines={1} style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 12 }}>{buyerName}</Text>
                    </View>
                </View>

                {/* Commodity Details */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                    <View style={{ backgroundColor: '#F3E5F5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Feather name="box" size={12} color="#9C27B0" />
                        <Text style={{ ...FONTS.fontXs, color: '#9C27B0', fontWeight: '700', fontSize: 11 }}>
                            {commodityName} • {totalQty} {qtyUnit}
                        </Text>
                    </View>
                </View>

                {/* Badges Row */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                    {/* Invoices Badge */}
                    <View style={{
                        backgroundColor: invoiceCount > 0 ? '#E6F2F7' : '#FFF5F6',
                        paddingHorizontal: 8,
                        paddingVertical: 5,
                        borderRadius: 8,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 4
                    }}>
                        <Feather name="file-text" size={12} color={invoiceCount > 0 ? '#5388D8' : '#EF4444'} />
                        <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: invoiceCount > 0 ? '#5388D8' : '#EF4444', fontSize: 10 }}>
                            {invoiceCount > 0 ? `${invoiceCount} Invoice${invoiceCount > 1 ? 's' : ''}` : 'No Invoice'}
                        </Text>
                    </View>

                    {/* Trips Badge */}
                    <View style={{
                        backgroundColor: tripCount > 0 ? '#F3E5F5' : '#FFF7E6',
                        paddingHorizontal: 8,
                        paddingVertical: 5,
                        borderRadius: 8,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 4
                    }}>
                        <Feather name="truck" size={12} color={tripCount > 0 ? '#9C27B0' : '#FFB020'} />
                        <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: tripCount > 0 ? '#9C27B0' : '#FFB020', fontSize: 10 }}>
                            {tripCount > 0 ? `${tripCount} Trip${tripCount > 1 ? 's' : ''}` : 'No Trips'}
                        </Text>
                    </View>

                    {/* Progress Badge */}
                    <View style={{
                        backgroundColor: progressBg,
                        paddingHorizontal: 8,
                        paddingVertical: 5,
                        borderRadius: 8,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 4
                    }}>
                        <Feather name="activity" size={12} color={progressColor} />
                        <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: progressColor, fontSize: 10 }}>
                            {progressText}
                        </Text>
                    </View>
                </View>

                {/* Divider Line */}
                <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginBottom: 12 }} />

                {/* Actions */}
                <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('LoadingDetails', { contract })}
                        style={{
                            flex: 1,
                            backgroundColor: COLORS.white,
                            borderWidth: 1,
                            borderColor: COLORS.borderColor,
                            borderRadius: 8,
                            paddingVertical: 10,
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'row',
                            gap: 8
                        }}
                    >
                        <Feather name="eye" size={16} color={COLORS.text} />
                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.text, fontSize: 13 }}>View</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => openActionModal(contract)}
                        style={{
                            flex: 1,
                            backgroundColor: COLORS.primary,
                            borderRadius: 8,
                            paddingVertical: 10,
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'row',
                            gap: 8
                        }}
                    >
                        <Feather name="truck" size={16} color={COLORS.white} />
                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.white, fontSize: 13 }}>Load</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Add Loading'} />

            {/* Search Header */}
            <View style={{ paddingHorizontal: 15, marginVertical: 12 }}>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: COLORS.white,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: COLORS.borderColor,
                    paddingHorizontal: 15,
                    height: 48,
                }}>
                    <Feather name="search" size={20} color={'rgba(0,0,0,0.4)'} />
                    <TextInput
                        style={{ ...FONTS.font, color: COLORS.title, flex: 1, marginLeft: 10, height: '100%' }}
                        placeholder="Search by contract no., seller, buyer..."
                        placeholderTextColor={'rgba(0,0,0,0.4)'}
                        value={contractSearchQuery}
                        onChangeText={setContractSearchQuery}
                    />
                    {contractSearchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setContractSearchQuery('')}>
                            <Feather name="x" size={18} color={'rgba(0,0,0,0.4)'} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Scrollable listing */}
            <ScrollView
                contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 15, paddingTop: 5 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
                }
            >
                {searchLoading ? (
                    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={{ ...FONTS.font, color: COLORS.label, marginTop: 10 }}>Loading contracts...</Text>
                    </View>
                ) : (
                    <View>
                        {filteredContracts.length > 0 ? (
                            filteredContracts.map((contract) => renderContractCard(contract))
                        ) : (
                            <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 60, backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: COLORS.borderColor, paddingHorizontal: 20 }}>
                                <Feather name="file-text" size={48} color={COLORS.borderColor} style={{ marginBottom: 15 }} />
                                <Text style={{ ...FONTS.h6, color: COLORS.title, fontWeight: '700' }}>No Active Contracts</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.text, opacity: 0.6, marginTop: 5, textAlign: 'center' }}>
                                    {contractSearchQuery ? 'Try adjusting your search criteria' : 'There are no active contracts available to load.'}
                                </Text>
                            </View>
                        )}
                    </View>
                )}
            </ScrollView>

            {/* Action Modal (Side Slide) */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={actionModalVisible}
                onRequestClose={closeActionModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 20
                }}>
                    <TouchableWithoutFeedback onPress={closeActionModal}>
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

                        {/* Modal Header */}
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <Text style={{ ...FONTS.h6, color: COLORS.title, fontWeight: '700', flex: 1, marginRight: 10 }} numberOfLines={1}>Select Action - {selectedContract?.contract_no || selectedContract?.contract_number || selectedContract?.id}</Text>
                            <TouchableOpacity onPress={closeActionModal} style={{ height: 36, width: 36, borderRadius: 18, backgroundColor: COLORS.backgroundColor, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.borderColor }}>
                                <Feather name="x" size={20} color={COLORS.title} />
                            </TouchableOpacity>
                        </View>

                        {/* Info Alert */}
                        <View style={{ backgroundColor: '#E6F2F7', padding: 12, borderRadius: 10, marginBottom: 20, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            <Feather name="info" size={18} color="#5388D8" />
                            <Text style={{ ...FONTS.fontXs, color: '#5388D8', flex: 1, lineHeight: 18, fontWeight: '600' }}>Please select the appropriate action for this contract.</Text>
                        </View>

                        <Text style={{ ...FONTS.font, color: COLORS.text, fontWeight: '600', marginBottom: 12 }}>Available Actions:</Text>

                        {/* Radio Options */}
                        <View style={{ gap: 10, marginBottom: 25 }}>
                            {actionOptions.map((option, index) => {
                                const isSelected = selectedAction === option;
                                return (
                                    <TouchableOpacity
                                        key={index}
                                        onPress={() => setSelectedAction(option)}
                                        activeOpacity={0.8}
                                        style={{
                                            borderWidth: isSelected ? 1.5 : 1,
                                            borderColor: isSelected ? COLORS.primary : COLORS.borderColor,
                                            backgroundColor: isSelected ? COLORS.primaryLight : COLORS.white,
                                            borderRadius: 12,
                                            paddingVertical: 14,
                                            paddingHorizontal: 16,
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            gap: 12
                                        }}
                                    >
                                        <View style={{
                                            height: 20,
                                            width: 20,
                                            borderRadius: 10,
                                            borderWidth: 2,
                                            borderColor: isSelected ? COLORS.primary : '#B0B0B0',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            {isSelected && (
                                                <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: COLORS.primary }} />
                                            )}
                                        </View>
                                        <Text style={{
                                            ...FONTS.font,
                                            color: COLORS.title,
                                            fontWeight: isSelected ? '700' : '500',
                                            fontSize: 14
                                        }}>
                                            {option}
                                        </Text>
                                    </TouchableOpacity>
                                )
                            })}
                        </View>

                        {/* Footer Buttons */}
                        <View style={{ flexDirection: 'row', gap: 12 }}>
                            {/* Cancel Button */}
                            <TouchableOpacity
                                onPress={closeActionModal}
                                style={{
                                    flex: 1,
                                    backgroundColor: '#FFF5F6',
                                    borderWidth: 1,
                                    borderColor: 'rgba(239, 68, 68, 0.2)',
                                    borderRadius: 12,
                                    paddingVertical: 12,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexDirection: 'row',
                                    gap: 8
                                }}
                            >
                                <Feather name="x-circle" size={16} color={COLORS.danger} />
                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.danger }}>Cancel</Text>
                            </TouchableOpacity>

                            {/* Proceed Button */}
                            <TouchableOpacity
                                onPress={handleProceed}
                                style={{
                                    flex: 1,
                                    backgroundColor: COLORS.primary,
                                    borderRadius: 12,
                                    paddingVertical: 12,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexDirection: 'row',
                                    gap: 8,
                                    shadowColor: COLORS.primary,
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.2,
                                    shadowRadius: 5,
                                    elevation: 4
                                }}
                            >
                                <Feather name="check" size={16} color={COLORS.white} />
                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white }}>Proceed</Text>
                            </TouchableOpacity>
                        </View>

                    </Animated.View>
                </View>
            </Modal>

            <CustomAlert
                visible={customAlert.visible}
                title={customAlert.title}
                message={customAlert.message}
                type={customAlert.type}
                onClose={() => setCustomAlert({ ...customAlert, visible: false })}
            />
        </SafeAreaView>
    );
};

export default AddLoading;
