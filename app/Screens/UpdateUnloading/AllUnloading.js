import React, { useState, useEffect, useMemo } from 'react';
import {
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    TextInput,
    StyleSheet,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from "react-native-vector-icons/Feather";
import { fetchAllUnloadingsRequest } from '../../store/slices/LoadingAndUnloading/Unloading/unloadingSlice';
import { SafeAreaView } from 'react-native-safe-area-context';

const AllUnloading = ({ navigation }) => {
    const dispatch = useDispatch();

    // Redux state
    const { allUnloadings = [], allUnloadingsLoading, allUnloadingsError } = useSelector((state) => state.unloading);

    // --- View State ---
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Fetch unloadings on mount
    useEffect(() => {
        dispatch(fetchAllUnloadingsRequest());
    }, [dispatch]);

    useEffect(() => {
        console.log("=== SCREEN REDUX ALL UNLOADINGS ===");
        console.log(JSON.stringify(allUnloadings, null, 2));
    }, [allUnloadings]);

    // --- Refresh Handler ---
    const handleRefresh = () => {
        setRefreshing(true);
        dispatch(fetchAllUnloadingsRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };



    // --- Filter unloadings based on query ---
    const filteredUnloadings = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return allUnloadings;

        return allUnloadings.filter(item => {
            const contractNo = (item.contract_number || item.contract_no || '').toLowerCase();
            const loadingObj = item.contractLoading || item.contract_loading;
            const truckNo = (item.truck_no || loadingObj?.truck_no || '').toLowerCase();
            const driverName = (item.driver_name || loadingObj?.driver_name || '').toLowerCase();
            const status = (item.unloading_status || item.status || '').toLowerCase();
            const id = (item.id || '').toString().toLowerCase();

            return contractNo.includes(query) || 
                   truckNo.includes(query) || 
                   driverName.includes(query) ||
                   status.includes(query) ||
                   id.includes(query);
        });
    }, [allUnloadings, searchQuery]);

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    // Helper for generating progress tag styles
    const getProgressTagStyle = (type, value) => {
        const val = (value || '').toLowerCase();
        let isSuccess = false;
        let isNone = val === 'none' || val === 'no rejection' || val === 'not filed' || !val;

        if (type === 'pre') {
            isSuccess = val.includes('complete') || val.includes('requested') || val.includes('surveyor');
        } else if (type === 'interim') {
            isSuccess = val.includes('filed') || val.includes('complete') || val.includes('report');
        } else if (type === 'post') {
            isSuccess = val.includes('filed') || val.includes('complete');
        } else if (type === 'rejection') {
            isSuccess = false; // Rejections are red or neutral grey
            const isRejected = val.includes('reject');
            if (isRejected) {
                return {
                    bg: '#FEECEC',
                    color: COLORS.danger,
                    text: value.toUpperCase()
                };
            }
        }

        if (isSuccess) {
            return {
                bg: '#E6F7ED',
                color: COLORS.success,
                text: value
            };
        } else if (isNone) {
            return {
                bg: '#F5F5F5',
                color: '#8A8A8F',
                text: value || 'None'
            };
        } else {
            // General active status
            return {
                bg: '#EAF2FF',
                color: COLORS.primary,
                text: value
            };
        }
    };

    // --- Unloading Card Render ---
    const renderUnloadingCard = (item, index) => {
        const loadingObj = item.contractLoading || item.contract_loading;
        const contractNo = item.contract_number || loadingObj?.contract_number || 'N/A';
        const invoiceNo = loadingObj?.invoice_number || item.invoice_number || 'No Invoice';
        const truckNo = item.truck_no || loadingObj?.truck_no || 'N/A';
        const driverName = item.driver_name || loadingObj?.driver_name || 'N/A';
        const loadedQty = item.loaded_quantity || loadingObj?.loaded_quantity || '0.00';
        const destination = item.destination || loadingObj?.destination || 'Warehouse';
        const date = item.date_of_unloading || item.createdAt || item.created_at;
        const status = item.unloading_status || item.status || 'Pending';

        // Sub-flows statuses
        const preUnloadingStatus = item.pre_unloading_status || 
            (item.preUnloadingDetail || item.pre_unloading_details ? 'Surveyor / Witness Requested' : 'Not Filed');
        const interimStatus = item.interim_status || 
            (item.interimReports?.length > 0 || item.interim_reports?.length > 0 ? 'Report Filed' : 'None');
        const postUnloadingStatus = item.post_unloading_status || 
            (item.postUnloadingDetail || item.post_unloading_details ? 'Complete' : 'Not Filed');
        const rejectionStatus = item.rejection_status || 
            (item.rejectedConsignments?.length > 0 || item.rejected_consignments?.length > 0 ? 'Consignment Rejected' : 'No Rejection');

        const isCompleted = status.toLowerCase() === 'completed' || status.toLowerCase() === 'active';
        const statusColor = isCompleted ? COLORS.success : '#FFB020';
        const statusBg = isCompleted ? '#E6F7ED' : '#FFF7E6';

        // Progress tags config
        const preStyle = getProgressTagStyle('pre', preUnloadingStatus);
        const interimStyle = getProgressTagStyle('interim', interimStatus);
        const postStyle = getProgressTagStyle('post', postUnloadingStatus);
        const rejectStyle = getProgressTagStyle('rejection', rejectionStatus);

        return (
            <View
                key={item.id || index}
                style={{
                    backgroundColor: COLORS.white,
                    borderRadius: SIZES.radius,
                    padding: 16,
                    marginBottom: 16,
                    borderWidth: 1,
                    borderColor: COLORS.borderColor,
                    borderTopWidth: 4,
                    borderTopColor: COLORS.primary,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.06,
                    shadowRadius: 10,
                    elevation: 3,
                }}
            >
                {/* Upper Body */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', borderBottomWidth: 1, borderBottomColor: '#F5F5F5', paddingBottom: 12, marginBottom: 12 }}>
                    
                    {/* Left Initials Circle & Contract */}
                    <View style={{ flexDirection: 'row', flex: 1, marginRight: 8 }}>
                        <View style={{
                            height: 44,
                            width: 44,
                            borderRadius: 22,
                            backgroundColor: COLORS.primary,
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            <Text style={{ ...FONTS.fontBold, color: COLORS.white, fontSize: 16 }}>TS</Text>
                        </View>
                        
                        <View style={{ marginLeft: 12, flex: 1 }}>
                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 15, marginBottom: 2 }} numberOfLines={1}>
                                {contractNo}
                            </Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Feather name="file-text" size={12} color={'#8A8A8F'} style={{ marginRight: 4 }} />
                                <Text style={{ ...FONTS.fontSm, color: '#8A8A8F' }} numberOfLines={1}>
                                    {invoiceNo}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* View Details Button */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => navigation.navigate('UnloadingDetails', { unloadingRecord: item })}
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            backgroundColor: COLORS.primary,
                            paddingHorizontal: 12,
                            paddingVertical: 8,
                            borderRadius: 8,
                        }}
                    >
                        <Feather name="eye" size={14} color={COLORS.white} style={{ marginRight: 6 }} />
                        <Text style={{ ...FONTS.fontBold, color: COLORS.white, fontSize: 11 }}>
                            View Details
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Grid Info */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12, rowGap: 8 }}>
                    <View style={{ width: '50%' }}>
                        <Text style={{ ...FONTS.fontSm, color: '#8A8A8F', marginBottom: 2 }}>TRUCK / DRIVER</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Feather name="truck" size={12} color={COLORS.title} style={{ marginRight: 4 }} />
                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 12 }} numberOfLines={1}>
                                {truckNo}
                            </Text>
                        </View>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginLeft: 16 }}>{driverName}</Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginLeft: 16 }}>{loadedQty} loaded</Text>
                    </View>
                    
                    <View style={{ width: '30%' }}>
                        <Text style={{ ...FONTS.fontSm, color: '#8A8A8F', marginBottom: 2 }}>DESTINATION</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 12 }} numberOfLines={1}>
                            {destination}
                        </Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>{formatDate(date)}</Text>
                    </View>

                    <View style={{ width: '20%', alignItems: 'flex-end' }}>
                        <Text style={{ ...FONTS.fontSm, color: '#8A8A8F', marginBottom: 4 }}>STATUS</Text>
                        <View style={{
                            backgroundColor: statusBg,
                            paddingHorizontal: 8,
                            paddingVertical: 3,
                            borderRadius: 6
                        }}>
                            <Text style={{
                                ...FONTS.fontXs,
                                fontWeight: '700',
                                color: statusColor,
                                textTransform: 'uppercase',
                                fontSize: 9
                            }}>
                                {status}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Request Progress Sub-flows */}
                <View style={{ borderTopWidth: 1, borderTopColor: '#F5F5F5', paddingTop: 10 }}>
                    <Text style={{ ...FONTS.fontXs, color: '#8A8A8F', fontWeight: '700', letterSpacing: 0.5, marginBottom: 8, textTransform: 'uppercase' }}>
                        Request Progress
                    </Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 2 }}>
                        {/* Pre-Unloading Tag */}
                        <View style={{ backgroundColor: preStyle.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, flexDirection: 'row', alignItems: 'center' }}>
                            <Feather name="check-circle" size={11} color={preStyle.color} style={{ marginRight: 4 }} />
                            <Text style={{ ...FONTS.fontXs, fontWeight: '600', color: preStyle.color }}>
                                Pre-Unloading: {preStyle.text}
                            </Text>
                        </View>

                        {/* Interim Tag */}
                        <View style={{ backgroundColor: interimStyle.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, flexDirection: 'row', alignItems: 'center' }}>
                            <Feather name="file-text" size={11} color={interimStyle.color} style={{ marginRight: 4 }} />
                            <Text style={{ ...FONTS.fontXs, fontWeight: '600', color: interimStyle.color }}>
                                Interim: {interimStyle.text}
                            </Text>
                        </View>

                        {/* Post-Unloading Tag */}
                        <View style={{ backgroundColor: postStyle.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, flexDirection: 'row', alignItems: 'center' }}>
                            <Feather name="archive" size={11} color={postStyle.color} style={{ marginRight: 4 }} />
                            <Text style={{ ...FONTS.fontXs, fontWeight: '600', color: postStyle.color }}>
                                Post-Unloading: {postStyle.text}
                            </Text>
                        </View>

                        {/* Rejection Tag */}
                        <View style={{ backgroundColor: rejectStyle.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, flexDirection: 'row', alignItems: 'center' }}>
                            <Feather name="slash" size={11} color={rejectStyle.color} style={{ marginRight: 4 }} />
                            <Text style={{ ...FONTS.fontXs, fontWeight: '600', color: rejectStyle.color }}>
                                {rejectStyle.text}
                            </Text>
                        </View>
                    </ScrollView>
                </View>

            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'All Unloadings'} />



            {/* Search Header */}
            <View style={{ paddingHorizontal: 15, marginTop: 15, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: COLORS.white,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: COLORS.borderColor,
                    paddingHorizontal: 15,
                    height: 48,
                    flex: 1,
                }}>
                    <Feather name="search" size={20} color={'rgba(0,0,0,0.4)'} />
                    <TextInput
                        style={{ ...FONTS.font, color: COLORS.title, flex: 1, marginLeft: 10, height: '100%' }}
                        placeholder="Search by contract, truck, driver..."
                        placeholderTextColor={'rgba(0,0,0,0.4)'}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Feather name="x" size={18} color={'rgba(0,0,0,0.4)'} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Record Count Badge */}
            <View style={{ paddingHorizontal: 15, marginBottom: 12, alignItems: 'flex-end' }}>
                <Text style={{ ...FONTS.fontSm, color: '#8A8A8F' }}>
                    Showing <Text style={{ fontWeight: '700', color: COLORS.title }}>{filteredUnloadings.length}</Text> of <Text style={{ fontWeight: '700', color: COLORS.title }}>{allUnloadings.length}</Text> records
                </Text>
            </View>

            {/* Main Content */}
            {allUnloadingsLoading && !refreshing ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : allUnloadingsError ? (
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[COLORS.primary]} />}
                >
                    <Feather name="alert-triangle" size={48} color={COLORS.danger} style={{ marginBottom: 12 }} />
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 8 }}>Failed to load unloadings</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginBottom: 20 }}>{allUnloadingsError}</Text>
                    <TouchableOpacity
                        style={{
                            backgroundColor: COLORS.primary,
                            paddingHorizontal: 20,
                            paddingVertical: 10,
                            borderRadius: 8,
                        }}
                        onPress={() => dispatch(fetchAllUnloadingsRequest())}
                    >
                        <Text style={{ ...FONTS.fontBold, color: COLORS.white }}>Retry</Text>
                    </TouchableOpacity>
                </ScrollView>
            ) : filteredUnloadings.length === 0 ? (
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[COLORS.primary]} />}
                >
                    <View style={{
                        width: 90,
                        height: 90,
                        borderRadius: 45,
                        backgroundColor: COLORS.primaryLight,
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginBottom: 20,
                        borderWidth: 1,
                        borderColor: '#E2E8F0',
                        shadowColor: COLORS.primary,
                        shadowOffset: { width: 0, height: 6 },
                        shadowOpacity: 0.1,
                        shadowRadius: 10,
                        elevation: 4,
                    }}>
                        <Feather name="refresh-cw" size={36} color={COLORS.primary} />
                    </View>
                    
                    <Text style={{ 
                        ...FONTS.h5, 
                        color: COLORS.title, 
                        marginBottom: 10,
                        fontWeight: '700',
                        textAlign: 'center'
                    }}>
                        No Unloadings Found
                    </Text>
                    
                    <Text style={{ 
                        ...FONTS.font, 
                        color: COLORS.text, 
                        textAlign: 'center',
                        lineHeight: 20,
                        maxWidth: 280,
                        opacity: 0.8,
                        marginBottom: 24
                    }}>
                        {searchQuery 
                            ? 'No matches found for your search. Try adjusting your query.' 
                            : 'No contract unloading records are currently available.'}
                    </Text>

                    {!searchQuery && (
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={handleRefresh}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                backgroundColor: COLORS.primary,
                                paddingHorizontal: 20,
                                paddingVertical: 12,
                                borderRadius: 30,
                                shadowColor: COLORS.primary,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.15,
                                shadowRadius: 6,
                                elevation: 3,
                            }}
                        >
                            <Feather name="refresh-cw" size={14} color={COLORS.white} style={{ marginRight: 8 }} />
                            <Text style={{ ...FONTS.fontBold, color: COLORS.white, fontSize: 13 }}>
                                Tap to Refresh
                            </Text>
                        </TouchableOpacity>
                    )}
                </ScrollView>
            ) : (
                <ScrollView
                    contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 30 }}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            colors={[COLORS.primary]}
                        />
                    }
                >
                    {filteredUnloadings.map((item, index) => renderUnloadingCard(item, index))}
                </ScrollView>
            )}
        </SafeAreaView>
    );
};

export default AllUnloading;
