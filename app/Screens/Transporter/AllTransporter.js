import React, { useState, useEffect, useRef } from 'react';
import { ScrollView, Text, View, TouchableOpacity, TextInput, ActivityIndicator, Alert, Modal, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { getTransportersRequest } from '../../store/slices/transporter/transporterSlice';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';
import ConfirmModal from '../../components/Modal/ConfirmModal';
import CustomAlert from '../../components/Modal/CustomAlert';
import { updateTransporterApi } from '../../services/api/transporter/transporterApi';

const AllTransporter = (props) => {
    const dispatch = useDispatch();
    const { transportersList, isFetchingTransporters, fetchTransportersError } = useSelector(state => state.transporter);

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [manageModalVisible, setManageModalVisible] = useState(false);
    const [selectedTransporter, setSelectedTransporter] = useState(null);

    const [confirmModalVisible, setConfirmModalVisible] = useState(false);
    const [pendingStatus, setPendingStatus] = useState(null);
    const [responseModalVisible, setResponseModalVisible] = useState(false);
    const [isSuccessResponse, setIsSuccessResponse] = useState(true);
    const [apiResponseMsg, setApiResponseMsg] = useState('');
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

    const scaleAnim = useRef(new Animated.Value(0.3)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (manageModalVisible) {
            Animated.parallel([
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    friction: 8,
                    tension: 50,
                    useNativeDriver: true,
                }),
                Animated.timing(opacityAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                })
            ]).start();
        }
    }, [manageModalVisible]);

    const closeManageModal = () => {
        Animated.parallel([
            Animated.timing(scaleAnim, {
                toValue: 0.3,
                duration: 150,
                useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
                toValue: 0,
                duration: 150,
                useNativeDriver: true,
            })
        ]).start(() => {
            setManageModalVisible(false);
        });
    };

    useEffect(() => {
        dispatch(getTransportersRequest());
    }, [dispatch]);

    useEffect(() => {
        if (fetchTransportersError) {
            setApiResponseMsg(fetchTransportersError);
            setIsSuccessResponse(false);
            setResponseModalVisible(true);
        }
    }, [fetchTransportersError]);

    // Local filtering
    const statCounts = React.useMemo(() =>
        (transportersList || []).reduce((acc, r) => {
            const st = (r.status || 'active').toLowerCase();
            acc[st] = (acc[st] || 0) + 1;
            return acc;
        }, {}),
        [transportersList]
    );

    const filteredTransporters = React.useMemo(() => {
        let list = statusFilter === 'all' 
            ? transportersList || []
            : (transportersList || []).filter(item => (item.status || 'active').toLowerCase() === statusFilter);

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            list = list.filter(item => {
                const name = (item.company_name || item.name || '').toLowerCase();
                const code = (item.company_code || item.id || '').toString().toLowerCase();
                return name.includes(query) || code.includes(query);
            });
        }
        return list;
    }, [transportersList, searchQuery, statusFilter]);

    const STATUS_TABS = [
        { key: 'all',      label: 'All',      color: COLORS.primary },
        { key: 'active',   label: 'Active',   color: '#00BA88' },
        { key: 'inactive', label: 'Inactive', color: '#FFB020' },
        { key: 'pending',  label: 'Pending',  color: '#fd7e14' },
        { key: 'blocked',  label: 'Blocked',  color: '#EF4444' },
    ];

    const updateTransporterStatus = (status) => {
        closeManageModal();
        setPendingStatus(status);
        setConfirmModalVisible(true);
    };

    const executeStatusUpdate = () => {
        setConfirmModalVisible(false);
        setIsUpdatingStatus(true);

        updateTransporterApi(selectedTransporter?.id, pendingStatus)
            .then(res => {
                setIsUpdatingStatus(false);
                setIsSuccessResponse(true);
                const msg = res.data?.message || 'Transporter updated successfully';
                setApiResponseMsg(msg);
                setResponseModalVisible(true);
                dispatch(getTransportersRequest());
            })
            .catch(err => {
                setIsUpdatingStatus(false);
                setIsSuccessResponse(false);
                const errorMsg = err.response?.data?.message || err.message || 'Failed to update transporter status';
                setApiResponseMsg(errorMsg);
                setResponseModalVisible(true);
            });
    };


    const getIconColors = (index) => {
        const colors = [
            { bg: '#E6F2F7', icon: '#5388D8' }, // Blue
            { bg: '#FFF7E6', icon: '#FFB020' }, // Orange
            { bg: '#F3E5F5', icon: '#9C27B0' }, // Purple
            { bg: '#E0F5F1', icon: '#00BA88' }, // Green
            { bg: '#FEE2E2', icon: '#EF4444' }, // Red
        ];
        return colors[index % colors.length];
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'All Transporters'}
            />

            {/* Search Header */}
            <View style={{
                paddingHorizontal: 20,
                paddingTop: 20,
                paddingBottom: 10,
                backgroundColor: COLORS.backgroundColor,
                zIndex: 10
            }}>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10
                }}>
                    <View style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: COLORS.white,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor: COLORS.borderColor,
                        paddingHorizontal: 15,
                        height: 50,
                        ...GlobalStyleSheet.shadow
                    }}>
                        <Feather name="search" size={20} color={'rgba(0,0,0,0.4)'} />
                        <TextInput
                            style={{ ...FONTS.font, color: COLORS.title, flex: 1, marginLeft: 10, height: '100%' }}
                            placeholder="Search Transporters..."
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
                    <TouchableOpacity
                        style={{
                            height: 50,
                            width: 50,
                            backgroundColor: COLORS.primary,
                            borderRadius: 12,
                            justifyContent: 'center',
                            alignItems: 'center',
                            ...GlobalStyleSheet.shadow
                        }}
                    >
                        <Feather name="search" size={24} color={COLORS.white} />
                    </TouchableOpacity>
                </View>

                {/* Status Tabs */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 12 }}>
                    {STATUS_TABS.map(tab => {
                        const count = tab.key === 'all' ? (transportersList || []).length : (statCounts[tab.key] || 0);
                        const isActive = statusFilter === tab.key;
                        const bgColor = isActive ? tab.color : (tab.key === 'all' ? COLORS.primaryLight : tab.color + '15');
                        return (
                            <TouchableOpacity
                                key={tab.key}
                                onPress={() => setStatusFilter(tab.key)}
                                style={{
                                    backgroundColor: bgColor,
                                    borderColor: tab.color + '40',
                                    borderWidth: 1,
                                    paddingHorizontal: 12,
                                    paddingVertical: 6,
                                    borderRadius: 20,
                                }}
                            >
                                <Text style={{ ...FONTS.fontSm, color: isActive ? COLORS.white : tab.color, fontWeight: isActive ? '600' : '500' }}>
                                    {tab.label}{count > 0 ? ` (${count})` : ''}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
                <View style={GlobalStyleSheet.container}>
                    {isFetchingTransporters ? (
                        <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                        </View>
                    ) : filteredTransporters.length === 0 ? (
                        <View style={{
                            flex: 1,
                            justifyContent: 'center',
                            alignItems: 'center',
                            paddingVertical: 60,
                            paddingHorizontal: 20,
                            backgroundColor: COLORS.white,
                            borderRadius: 16,
                            borderWidth: 1,
                            borderColor: COLORS.borderColor,
                            marginTop: 20,
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.05,
                            shadowRadius: 5,
                            elevation: 2,
                        }}>
                            <View style={{
                                width: 80,
                                height: 80,
                                borderRadius: 40,
                                backgroundColor: COLORS.primaryLight,
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginBottom: 20,
                                borderWidth: 1,
                                borderColor: 'rgba(254, 68, 135, 0.15)',
                            }}>
                                <Feather name="truck" size={36} color={COLORS.primary} />
                            </View>
                            <Text style={{
                                ...FONTS.h5,
                                color: COLORS.title,
                                fontWeight: '700',
                                textAlign: 'center',
                                marginBottom: 8
                            }}>
                                No Transporters Found
                            </Text>
                            <Text style={{
                                ...FONTS.font,
                                color: COLORS.text,
                                opacity: 0.7,
                                textAlign: 'center',
                                lineHeight: 20,
                                maxWidth: 260
                            }}>
                                There are no transporters registered yet. Add your first transporter to start managing shipments.
                            </Text>
                        </View>
                    ) : (
                        filteredTransporters.map((data, index) => {
                            const borderLeftColor = data.status === 'blocked' ? COLORS.danger : (data.status === 'inactive' ? COLORS.secondary : COLORS.primary);
                            return (
                                <View
                                    key={data.id || index}
                                    style={{
                                        marginBottom: 16,
                                        borderRadius: 16,
                                        backgroundColor: COLORS.white,
                                        padding: 16,
                                        borderWidth: 1,
                                        borderColor: COLORS.borderColor,
                                        borderLeftWidth: 5,
                                        borderLeftColor: borderLeftColor,
                                        ...GlobalStyleSheet.shadow,
                                        elevation: 3,
                                    }}
                                >
                                    {/* Header Section */}
                                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                            <LinearGradient
                                                colors={[COLORS.primary, COLORS.secondary]}
                                                style={{
                                                    height: 48,
                                                    width: 48,
                                                    borderRadius: 24,
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    marginRight: 12,
                                                }}
                                            >
                                                <Text style={{ ...FONTS.h5, color: COLORS.white, fontWeight: '700' }}>
                                                    {(data.company_name || data.name || 'T')[0].toUpperCase()}
                                                </Text>
                                            </LinearGradient>
                                            <View style={{ flex: 1, marginRight: 8 }}>
                                                <Text numberOfLines={1} style={{ ...FONTS.fontBold, fontSize: 16, color: COLORS.title, marginBottom: 4 }}>
                                                    {data.company_name || data.name || 'N/A'}
                                                </Text>
                                                <View style={{ backgroundColor: COLORS.primaryLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, alignSelf: 'flex-start' }}>
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.primary, fontWeight: '700', fontSize: 10 }}>
                                                        <Feather name="hash" size={10} /> {data.company_code || data.id || 'N/A'}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                            <View style={{
                                                backgroundColor: data.status === 'active' || !data.status ? '#E0F5F1' : (data.status === 'blocked' ? '#FEE2E2' : (data.status === 'inactive' ? '#FFF7E6' : '#F3F4F6')),
                                                paddingHorizontal: 10,
                                                paddingVertical: 4,
                                                borderRadius: 20,
                                                flexDirection: 'row',
                                                alignItems: 'center'
                                            }}>
                                                <View style={{
                                                    height: 6,
                                                    width: 6,
                                                    borderRadius: 3,
                                                    backgroundColor: data.status === 'active' || !data.status ? '#00BA88' : (data.status === 'blocked' ? '#EF4444' : (data.status === 'inactive' ? '#FFB020' : '#80776bff')),
                                                    marginRight: 6
                                                }} />
                                                <Text style={{
                                                    ...FONTS.fontXs,
                                                    color: data.status === 'active' || !data.status ? '#00BA88' : (data.status === 'blocked' ? '#EF4444' : (data.status === 'inactive' ? '#FFB020' : '#6B7280')),
                                                    fontWeight: '700',
                                                    textTransform: 'capitalize'
                                                }}>
                                                    {data.status || 'Active'}
                                                </Text>
                                            </View>
                                            <TouchableOpacity
                                                onPress={() => {
                                                    setSelectedTransporter(data);
                                                    setManageModalVisible(true);
                                                }}
                                                activeOpacity={0.8}
                                                style={{
                                                    height: 32,
                                                    width: 32,
                                                    borderRadius: 16,
                                                    backgroundColor: '#F3F4F6',
                                                    justifyContent: 'center',
                                                    alignItems: 'center'
                                                }}
                                            >
                                                <Feather name="more-vertical" size={16} color={COLORS.title} />
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    {/* Details Grid Section */}
                                    <View style={{
                                        flexDirection: 'row',
                                        flexWrap: 'wrap',
                                        justifyContent: 'space-between',
                                        rowGap: 12
                                    }}>
                                        {/* Grid Item: PAN */}
                                        <View style={{ width: '48%', flexDirection: 'row', alignItems: 'center' }}>
                                            <View style={{
                                                height: 32,
                                                width: 32,
                                                borderRadius: 16,
                                                backgroundColor: '#F8F9FB',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginRight: 8
                                            }}>
                                                <Feather name="credit-card" size={14} color={COLORS.secondary} />
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 10, fontWeight: '600' }}>PAN</Text>
                                                <Text numberOfLines={1} style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 12 }}>
                                                    {data.panNumber || data.pan_number || '-'}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Grid Item: GST */}
                                        <View style={{ width: '48%', flexDirection: 'row', alignItems: 'center' }}>
                                            <View style={{
                                                height: 32,
                                                width: 32,
                                                borderRadius: 16,
                                                backgroundColor: '#F8F9FB',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginRight: 8
                                            }}>
                                                <Feather name="file-text" size={14} color={COLORS.secondary} />
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 10, fontWeight: '600' }}>GST</Text>
                                                <Text numberOfLines={1} style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 12 }}>
                                                    {data.gstNumber || data.gst_number || '-'}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Grid Item: Phone */}
                                        <View style={{ width: '48%', flexDirection: 'row', alignItems: 'center' }}>
                                            <View style={{
                                                height: 32,
                                                width: 32,
                                                borderRadius: 16,
                                                backgroundColor: '#F8F9FB',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginRight: 8
                                            }}>
                                                <Feather name="phone-call" size={14} color={COLORS.secondary} />
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 10, fontWeight: '600' }}>Phone</Text>
                                                <Text numberOfLines={1} style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 12 }}>
                                                    {data.phone || '-'}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Grid Item: Email */}
                                        <View style={{ width: '48%', flexDirection: 'row', alignItems: 'center' }}>
                                            <View style={{
                                                height: 32,
                                                width: 32,
                                                borderRadius: 16,
                                                backgroundColor: '#F8F9FB',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginRight: 8
                                            }}>
                                                <Feather name="mail" size={14} color={COLORS.secondary} />
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 10, fontWeight: '600' }}>Email</Text>
                                                <Text numberOfLines={1} style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 12 }}>
                                                    {data.email || '-'}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </View>
            </ScrollView>

            {/* Floating Action Button */}
            <View style={{ position: 'absolute', bottom: 30, right: 30 }}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => props.navigation.navigate('AddTransporter')}
                    style={{
                        height: 70,
                        width: 70,
                        backgroundColor: COLORS.primary,
                        borderRadius: 20,
                        alignItems: 'center',
                        justifyContent: 'center',
                        shadowColor: COLORS.primary,
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.5,
                        shadowRadius: 10,
                        elevation: 10,
                    }}
                >
                    <View style={{
                        height: 38,
                        width: 38,
                        backgroundColor: COLORS.white,
                        borderRadius: 12,
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Feather name="plus" size={24} color={COLORS.primary} />
                    </View>
                </TouchableOpacity>
            </View>

            {/* Beautiful Center Dialog Status Modal */}
            <Modal
                animationType="none"
                transparent={true}
                visible={manageModalVisible}
                onRequestClose={closeManageModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 20
                }}>
                    <TouchableOpacity
                        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                        activeOpacity={1}
                        onPress={closeManageModal}
                    />
                    <Animated.View style={{
                        backgroundColor: COLORS.white,
                        borderRadius: 24,
                        paddingHorizontal: 20,
                        paddingVertical: 24,
                        width: '100%',
                        maxWidth: 340,
                        position: 'relative',
                        elevation: 5,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        transform: [{ scale: scaleAnim }],
                        opacity: opacityAnim,
                    }}>
                        {/* Close button at the top corner */}
                        <TouchableOpacity
                            onPress={closeManageModal}
                            activeOpacity={0.7}
                            style={{
                                position: 'absolute',
                                top: 16,
                                right: 16,
                                zIndex: 10,
                                padding: 4,
                            }}
                        >
                            <Feather name="x" size={20} color={COLORS.title} />
                        </TouchableOpacity>

                        {/* Title block */}
                        <View style={{ paddingRight: 20 }}>
                            <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 4 }}>
                                Manage Transporter
                            </Text>
                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 20, fontSize: 13 }}>
                                Update status for {selectedTransporter?.company_name || selectedTransporter?.name}
                            </Text>
                        </View>

                        {/* Status Choices */}
                        <View style={{ gap: 12 }}>
                            {/* Set Active Option */}
                            <TouchableOpacity
                                onPress={() => updateTransporterStatus('active')}
                                activeOpacity={0.7}
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    padding: 12,
                                    borderRadius: 14,
                                    backgroundColor: '#E0F5F1',
                                    borderWidth: 1,
                                    borderColor: 'rgba(0, 186, 136, 0.15)'
                                }}
                            >
                                <View style={{
                                    height: 36,
                                    width: 36,
                                    borderRadius: 18,
                                    backgroundColor: '#00BA88',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    marginRight: 12
                                }}>
                                    <Feather name="check" size={18} color={COLORS.white} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ ...FONTS.fontBold, color: '#00BA88', fontSize: 14, marginBottom: 1 }}>
                                        Set Status: Active
                                    </Text>
                                    <Text style={{ ...FONTS.fontXs, color: '#6A6A6A', fontSize: 10 }} numberOfLines={1}>
                                        Ready to take new loads
                                    </Text>
                                </View>
                            </TouchableOpacity>

                            {/* Set Inactive Option */}
                            <TouchableOpacity
                                onPress={() => updateTransporterStatus('inactive')}
                                activeOpacity={0.7}
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    padding: 12,
                                    borderRadius: 14,
                                    backgroundColor: '#FFF7E6',
                                    borderWidth: 1,
                                    borderColor: 'rgba(255, 176, 32, 0.15)'
                                }}
                            >
                                <View style={{
                                    height: 36,
                                    width: 36,
                                    borderRadius: 18,
                                    backgroundColor: '#FFB020',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    marginRight: 12
                                }}>
                                    <Feather name="alert-circle" size={18} color={COLORS.white} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ ...FONTS.fontBold, color: '#FFB020', fontSize: 14, marginBottom: 1 }}>
                                        Set Status: Inactive
                                    </Text>
                                    <Text style={{ ...FONTS.fontXs, color: '#6A6A6A', fontSize: 10 }} numberOfLines={1}>
                                        Temporarily pause allocations
                                    </Text>
                                </View>
                            </TouchableOpacity>

                            {/* Set Blocked Option */}
                            <TouchableOpacity
                                onPress={() => updateTransporterStatus('blocked')}
                                activeOpacity={0.7}
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    padding: 12,
                                    borderRadius: 14,
                                    backgroundColor: '#FEE2E2',
                                    borderWidth: 1,
                                    borderColor: 'rgba(239, 68, 68, 0.15)'
                                }}
                            >
                                <View style={{
                                    height: 36,
                                    width: 36,
                                    borderRadius: 18,
                                    backgroundColor: '#EF4444',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    marginRight: 12
                                }}>
                                    <Feather name="slash" size={18} color={COLORS.white} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ ...FONTS.fontBold, color: '#EF4444', fontSize: 14, marginBottom: 1 }}>
                                        Block Transporter
                                    </Text>
                                    <Text style={{ ...FONTS.fontXs, color: '#6A6A6A', fontSize: 10 }} numberOfLines={1}>
                                        Restrict all operations
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                    </Animated.View>
                </View>
            </Modal>

            {/* Confirmation Dialog Modal */}
            <ConfirmModal
                visible={confirmModalVisible}
                status={pendingStatus}
                transporterName={selectedTransporter?.company_name || selectedTransporter?.name}
                onConfirm={executeStatusUpdate}
                onCancel={() => setConfirmModalVisible(false)}
            />

            {/* API Response Alert Dialog Modal */}
            <CustomAlert
                visible={responseModalVisible}
                isSuccess={isSuccessResponse}
                message={apiResponseMsg}
                onClose={() => setResponseModalVisible(false)}
            />

            {/* Spinner Overlay */}
            {isUpdatingStatus && (
                <View style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 9999
                }}>
                    <View style={{
                        backgroundColor: COLORS.white,
                        padding: 24,
                        borderRadius: 16,
                        alignItems: 'center',
                        justifyContent: 'center',
                        elevation: 5,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                    }}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={{ ...FONTS.font, color: COLORS.title, marginTop: 12, fontWeight: '600' }}>
                            Updating status...
                        </Text>
                    </View>
                </View>
            )}
        </SafeAreaView>
    );
};

export default AllTransporter;
