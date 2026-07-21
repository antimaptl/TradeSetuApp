import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl, Modal } from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getAllContractsRequest, cancelContractRequest, resetCancelContract } from '../../store/slices/contract/allContract/allContractSlice';
import axiosInstance from '../../services/api/axiosInstance';
import CustomAlert from '../../components/Modal/CustomAlert';

const TO_MT = {
  mt: 1, "metric tonne": 1, "metric ton": 1, tonne: 1, t: 1,
  ton: 0.907185, "short ton": 0.907185,
  quintal: 0.1, qtl: 0.1, q: 0.1,
  kg: 0.001, kilogram: 0.001, kgs: 0.001,
  g: 0.000001, gram: 0.000001,
  maund: 0.04, md: 0.04,
  bag: 0.05,
};

const toMT = (qty, unit) => {
  const q = parseFloat(qty) || 0;
  if (!q) return 0;
  const key = (unit || "mt").toString().toLowerCase().trim();
  const factor = TO_MT[key] ?? 1; // unknown unit → assume MT
  return q * factor;
};


const AllContract = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState('active');
    const [refreshing, setRefreshing] = useState(false);

    // Cancel modal states
    const [cancelModalVisible, setCancelModalVisible] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const [cancellationReason, setCancellationReason] = useState('');
    const [checkingRole, setCheckingRole] = useState(false);
    const [checkingLoading, setCheckingLoading] = useState(false);

    // CustomAlert States
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('info');
    const [alertConfirmHandler, setAlertConfirmHandler] = useState(null);

    const showAlert = (title, message, type = 'info', onConfirm = null) => {
        setAlertTitle(title);
        setAlertMessage(message);
        setAlertType(type);
        setAlertConfirmHandler(() => onConfirm);
        setAlertVisible(true);
    };

    // Redux state
    const { contracts, isLoading, error, isCancelling, cancelSuccess, cancelError } = useSelector(state => state.allContract);

    // Fetch contracts on mount
    useEffect(() => {
        dispatch(getAllContractsRequest());
    }, [dispatch]);

    // Handle cancel success/error
    useEffect(() => {
        if (cancelSuccess) {
            showAlert('Success', 'Contract cancellation request submitted successfully', 'success', () => {
                dispatch(resetCancelContract());
                dispatch(getAllContractsRequest()); // Refresh list
            });
        }

        if (cancelError) {
            showAlert('Error', cancelError, 'error', () => {
                dispatch(resetCancelContract());
            });
        }
    }, [cancelSuccess, cancelError, dispatch]);

    // Refresh handler
    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getAllContractsRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Handle cancel contract (with role/loading checks)
    const handleCancelContract = async (contract) => {
        setCheckingRole(true);
        try {
            // 1. Permission check
            const roleRes = await axiosInstance.get(`/contract/${contract.id}/my-role`);
            if (!roleRes.data?.permissions?.can_cancel) {
                const roleName = (roleRes.data?.my_roles || []).join(", ") || "Your role";
                showAlert("Not Permitted", `${roleName} doesn't have permission to cancel this contract, only Contract Creator can cancel contract.`, "warning");
                setCheckingRole(false);
                return;
            }

            // 2. Loading check
            setCheckingRole(false);
            setCheckingLoading(true);
            const loadingRes = await axiosInstance.get(`/contract-loading/by-contract/${contract.id}`);
            const loadings = loadingRes.data?.loadings || loadingRes.data || [];
            if (loadings.length > 0) {
                showAlert("Cancellation Not Allowed", `This contract already has ${loadings.length} loading(s) recorded. A contract with active loadings cannot be cancelled.`, "warning");
                setCheckingLoading(false);
                return;
            }

            // 3. Prompt cancellation reason modal
            setCheckingLoading(false);
            setSelectedContract(contract);
            setCancellationReason('');
            setCancelModalVisible(true);
        } catch (err) {
            console.error(err);
            showAlert("Check Failed", err?.response?.data?.message || "Unable to verify contract status. Please try again.", "error");
            setCheckingRole(false);
            setCheckingLoading(false);
        }
    };

    const handleSubmitCancellation = () => {
        if (!cancellationReason.trim()) {
            showAlert("Validation", "Please enter the reason for cancellation.", "warning");
            return;
        }
        dispatch(cancelContractRequest({
            contract_id: selectedContract.id,
            cancellation_reason: cancellationReason
        }));
        setCancelModalVisible(false);
    };

    const filteredData = contracts.filter(item => {
        // Status filter
        const itemStatus = (item.status || '').toLowerCase();
        if (statusFilter !== 'all') {
            if (itemStatus !== statusFilter) {
                return false;
            }
        }

        // Search text filter
        const q = searchText.toLowerCase();
        return (
            (item.contract_number || item.id || '').toString().toLowerCase().includes(q) ||
            (item.seller_name || item.seller || '').toLowerCase().includes(q) ||
            (item.buyer_name || item.buyer || '').toLowerCase().includes(q)
        );
    });

    const renderItem = (item, index) => {
        const contractId = item.contract_number || item.id;
        const status = item.status || 'Active';
        const buyerName = item.buyer_name || item.buyer || '-';
        const sellerName = item.seller_name || item.seller || '-';
        const commodityDetails = item.commodityDetails || [];
        const totalQty = commodityDetails.reduce((sum, c) => sum + toMT(c.quantity, c.quantity_unit), 0);
        const period = (item.delivery_period_from && item.delivery_period_to)
            ? `${item.delivery_period_from.split('T')[0]} - ${item.delivery_period_to.split('T')[0]}`
            : '-';

        return (
            <View key={index} style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15, paddingHorizontal: 15, paddingVertical: 15 }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, fontSize: 16 }}>{contractId}</Text>
                    <View style={{ backgroundColor: status === 'active' || status === 'Active' ? COLORS.successLight : COLORS.dangerLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 }}>
                        <Text style={{ ...FONTS.fontXs, color: status === 'active' || status === 'Active' ? COLORS.success : COLORS.danger, fontWeight: '700' }}>{status.toUpperCase()}</Text>
                    </View>
                </View>

                <View style={{ gap: 8 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Buyer:</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{buyerName}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Seller:</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{sellerName}</Text>
                    </View>
                    
                    {/* Multiple Commodities */}
                    <View style={{ marginVertical: 4 }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13, marginBottom: 6 }}>Commodities:</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                            {commodityDetails.map((c, ci) => (
                                <View
                                    key={ci}
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        paddingHorizontal: 8,
                                        paddingVertical: 4,
                                        borderRadius: 12,
                                        backgroundColor: '#f3f4f8',
                                        borderWidth: 1,
                                        borderColor: '#e9ecef',
                                        gap: 4,
                                    }}
                                >
                                    <Feather name="package" size={10} color="#556ee6" />
                                    <Text style={{ ...FONTS.fontXs, fontWeight: '600', color: '#556ee6', fontSize: 11 }}>
                                        {c.commodity_name || 'Commodity'}
                                    </Text>
                                    {c.price ? (
                                        <Text style={{ ...FONTS.fontXs, fontWeight: '500', color: '#374151', fontSize: 11 }}>
                                            · ₹{c.price}/{c.price_unit || 'MT'}
                                        </Text>
                                    ) : null}
                                    {c.quantity ? (
                                        <Text style={{ ...FONTS.fontXs, fontWeight: '500', color: '#6b7280', fontSize: 11 }}>
                                            ({c.quantity} {c.quantity_unit || 'MT'})
                                        </Text>
                                    ) : null}
                                </View>
                            ))}
                        </View>
                    </View>

                    {totalQty > 0 && (
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                            <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Total Qty (MT):</Text>
                            <View style={{ backgroundColor: '#eef2ff', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                                <Text style={{ ...FONTS.fontXs, color: '#4f46e5', fontWeight: '700' }}>{totalQty.toFixed(2)} MT</Text>
                            </View>
                        </View>
                    )}

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Period:</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{period}</Text>
                    </View>
                </View>

                {/* Actions */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, gap: 10, borderTopWidth: 1, borderTopColor: COLORS.borderColor, paddingTop: 10 }}>

                    <View style={{ flex: 1, }}>
                        <TouchableOpacity
                            onPress={() => navigation.navigate('ContractDetails', { contractId: item.id || item.contract_id })}
                            style={{
                                flex: 1,
                                backgroundColor: COLORS.input,
                                paddingVertical: 8,
                                borderRadius: 8,
                                alignItems: 'center',
                                flexDirection: 'row',
                                justifyContent: 'center',
                                gap: 5
                            }}
                        >
                            <Feather name="eye" size={16} color={COLORS.text} />
                            <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.text }}>View Details</Text>
                        </TouchableOpacity>
                    </View>
                    {status.toLowerCase() === 'active' && (
                        <View style={{ flex: 1 }}>
                            <TouchableOpacity
                                onPress={() => handleCancelContract(item)}
                                disabled={isCancelling}
                                style={{
                                    flex: 1,
                                    paddingVertical: 8,
                                    backgroundColor: COLORS.danger,
                                    borderRadius: 8,
                                    alignItems: 'center',
                                    flexDirection: 'row',
                                    justifyContent: 'center',
                                    gap: 5
                                }}
                            >
                                <Feather name="x-circle" size={16} color={COLORS.white} />
                                <Text style={{ ...FONTS.fontSm, color: COLORS.white, fontWeight: '600' }}>Cancel Request</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'All Contracts'} />

            {/* FIXED TOP FILTER BAR */}
            <View style={{ backgroundColor: COLORS.white, padding: 15, borderBottomWidth: 1, borderBottomColor: COLORS.borderColorLight }}>
                {/* Search Input */}
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8f9fa', borderWidth: 1, borderColor: '#e9ecef', borderRadius: 8, paddingHorizontal: 10, height: 42, marginBottom: 12 }}>
                    <Feather name="search" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
                    <TextInput
                        style={{ flex: 1, ...FONTS.fontSm, color: '#374151', padding: 0 }}
                        placeholder="Search by contract no., buyer, seller..."
                        placeholderTextColor="#9ca3af"
                        value={searchText}
                        onChangeText={setSearchText}
                    />
                </View>

                {/* Status Segment Tabs */}
                <View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 5 }}>
                        {[
                            { key: 'all',       label: 'All',       color: '#556ee6', bg: '#eef0fb' },
                            { key: 'active',    label: 'Active',    color: '#0ab39c', bg: '#e6f9f6' },
                            { key: 'pending',   label: 'Pending',   color: '#fd7e14', bg: '#fff3e0' },
                            { key: 'completed', label: 'Completed', color: '#6f42c1', bg: '#f0ebff' },
                            { key: 'cancelled', label: 'Cancelled', color: '#f46a6a', bg: '#fff0f0' },
                        ].map(tab => {
                            const isSelected = statusFilter === tab.key;
                            return (
                                <TouchableOpacity
                                    key={tab.key}
                                    onPress={() => setStatusFilter(tab.key)}
                                    style={{
                                        paddingHorizontal: 14,
                                        paddingVertical: 6,
                                        borderRadius: 20,
                                        backgroundColor: isSelected ? tab.color : tab.bg,
                                        borderWidth: 1,
                                        borderColor: isSelected ? tab.color : `${tab.color}20`,
                                    }}
                                >
                                    <Text style={{
                                        ...FONTS.fontXs,
                                        fontWeight: '700',
                                        color: isSelected ? COLORS.white : tab.color,
                                    }}>
                                        {tab.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={{ paddingHorizontal: 15, paddingVertical: 15, paddingBottom: 50 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title }}>
                        {`Contracts (${filteredData.length})`}
                    </Text>
                </View>

                {isLoading ? (
                    <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 30 }} />
                ) : filteredData.length === 0 ? (
                    <View style={{ alignItems: 'center', marginTop: 30 }}>
                        <Text style={{ ...FONTS.font, color: COLORS.text }}>No contracts found</Text>
                    </View>
                ) : (
                    filteredData.map((item, index) => renderItem(item, index))
                )}
            </ScrollView>

            {/* Checking loader overlays */}
            {(checkingRole || checkingLoading) && (
                <View style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 9999
                }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.white, marginTop: 10, fontWeight: '600' }}>
                        {checkingRole ? "Verifying Permissions..." : "Checking Loadings Status..."}
                    </Text>
                </View>
            )}

            {/* Cancel Request Modal */}
            <Modal
                visible={cancelModalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setCancelModalVisible(false)}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 20
                }}>
                    <View style={{
                        width: '100%',
                        maxWidth: 400,
                        backgroundColor: COLORS.white,
                        borderRadius: 16,
                        padding: 20,
                        gap: 15,
                        ...GlobalStyleSheet.shadow
                    }}>
                        <Text style={{ ...FONTS.h5, color: COLORS.title }}>Cancel Contract – {selectedContract?.contract_number || selectedContract?.id}</Text>
                        
                        <View style={{ gap: 8 }}>
                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>Cancellation Reason *</Text>
                            <TextInput
                                style={{
                                    borderWidth: 1,
                                    borderColor: COLORS.borderColor,
                                    borderRadius: 8,
                                    padding: 10,
                                    height: 100,
                                    textAlignVertical: 'top',
                                    color: COLORS.title,
                                    ...FONTS.font
                                }}
                                multiline={true}
                                placeholder="Enter the reason for cancellation..."
                                value={cancellationReason}
                                onChangeText={setCancellationReason}
                            />
                        </View>

                        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                            <TouchableOpacity
                                onPress={() => setCancelModalVisible(false)}
                                style={{ flex: 1, backgroundColor: COLORS.redBg, paddingVertical: 10, borderRadius: 8, alignItems: 'center' }}
                            >
                                <Text style={{ ...FONTS.font, color: COLORS.danger, fontWeight: '600' }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleSubmitCancellation}
                                style={{ flex: 1, backgroundColor: COLORS.blueButton, paddingVertical: 10, borderRadius: 8, alignItems: 'center' }}
                            >
                                <Text style={{ ...FONTS.font, color: COLORS.white, fontWeight: '600' }}>Submit Request</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Custom Alert Modal */}
            <CustomAlert
                visible={alertVisible}
                title={alertTitle}
                message={alertMessage}
                type={alertType}
                onConfirm={() => {
                    setAlertVisible(false);
                    if (alertConfirmHandler) {
                        alertConfirmHandler();
                    }
                }}
            />

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({});

export default AllContract;
