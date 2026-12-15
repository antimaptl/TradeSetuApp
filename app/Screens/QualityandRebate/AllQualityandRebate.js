import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Modal, TouchableWithoutFeedback, Animated, Dimensions, Easing, ActivityIndicator, Alert, TextInput, Linking, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { getAllSchedulesRequest, deleteScheduleRequest, resetDeleteSchedule, updateScheduleRequest } from '../../store/slices/QualityandRebate/allQualityandRebate';
import { getAllPartiesRequest } from '../../store/slices/party/allParty';
import { getCategoriesRequest } from '../../store/slices/QualityandRebate/addQualityandRebate';
import CustomAlert from '../../components/Modal/CustomAlert';
import axiosInstance, { BASE_URL } from '../../services/api/axiosInstance';

const { width } = Dimensions.get('window');

const EditableDetailItem = ({ label, value, field, fullWidth = false, editable = true, isEditing, editFormData, handleInputChange }) => {
    if (isEditing && editable && field) {
        return (
            <View style={{ marginBottom: 18, width: fullWidth ? '100%' : '48%' }}>
                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 8, opacity: 0.7 }}>{label}</Text>
                <TextInput
                    style={{
                        ...FONTS.font,
                        color: COLORS.title,
                        backgroundColor: '#FAFAFA',
                        borderWidth: 1,
                        borderColor: COLORS.borderColor,
                        borderRadius: 8,
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        height: 45
                    }}
                    value={editFormData?.[field] || ''}
                    onChangeText={(text) => handleInputChange(field, text)}
                    placeholder={`Enter ${label}`}
                    placeholderTextColor={COLORS.text}
                />
            </View>
        );
    }

    return (
        <View style={{ marginBottom: 18, width: fullWidth ? '100%' : '48%' }}>
            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 6, opacity: 0.7 }}>{label}</Text>
            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{value}</Text>
        </View>
    );
};

const formatCreatedDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'N/A';
        const day = date.getDate();
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const month = monthNames[date.getMonth()];
        const year = date.getFullYear();
        return `${day} ${month} ${year}`;
    } catch (e) {
        return 'N/A';
    }
};

const getAbsoluteFileUrl = (filePath) => {
    if (!filePath) return '';
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
        return filePath;
    }
    // Remove /api from BASE_URL to get the main backend path (e.g. https://tradesetu.com/apiv4)
    const baseUrlPart = BASE_URL.split('/api')[0];

    // Check if filePath already starts with /uploads or uploads
    if (filePath.startsWith('/uploads/') || filePath.startsWith('uploads/')) {
        const cleanPath = filePath.startsWith('/') ? filePath : '/' + filePath;
        return `${baseUrlPart}${cleanPath}`;
    }

    // Otherwise, assume it needs the /uploads/ prefix
    const cleanPath = filePath.startsWith('/') ? filePath : '/' + filePath;
    return `${baseUrlPart}/uploads${cleanPath}`;
};

const getFileName = (filePath) => {
    if (!filePath) return 'document';
    const parts = filePath.split('/');
    return parts[parts.length - 1];
};

const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'N/A';
        const day = date.getDate();
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const month = monthNames[date.getMonth()];
        const year = date.getFullYear();

        let hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'

        return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
    } catch (e) {
        return 'N/A';
    }
};

const ScheduleCard = ({ data, onView, onDelete, partyName, commodityName }) => {
    // Format date if available
    const formattedDate = formatCreatedDate(data.created_at || data.createdAt);

    return (
        <View
            style={{
                backgroundColor: COLORS.white,
                borderColor: COLORS.borderColor,
                borderWidth: 1,
                borderRadius: SIZES.radius,
                padding: 16,
                marginBottom: 15,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 3,
            }}
        >
            {/* Header section with Icon and ID */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                <View style={{
                    height: 45,
                    width: 45,
                    borderRadius: 12,
                    backgroundColor: COLORS.primaryLight,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 15,
                }}>
                    <Feather name="file-text" size={22} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.7, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2, fontSize: 10 }}>
                        Schedule ID
                    </Text>
                    <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16, fontWeight: '700' }}>
                        {data.schedule_id || 'N/A'}
                    </Text>
                    <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.8, marginTop: 1, fontWeight: '600', fontSize: 11 }}>
                        ID: {data.id}
                    </Text>
                </View>
            </View>

            {/* Separator line */}
            <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginBottom: 15 }} />

            {/* Fields Grid */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 15, marginBottom: 10 }}>
                {/* Commodity Column */}
                <View style={{ width: '50%', paddingRight: 10 }}>
                    <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.7, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6, fontSize: 10 }}>
                        Commodity
                    </Text>
                    <View style={{
                        backgroundColor: '#F3F4F6',
                        borderWidth: 1,
                        borderColor: '#E5E7EB',
                        borderRadius: 10,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        alignSelf: 'flex-start',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 5
                    }}>
                        <Feather name="package" size={11} color="#4B5563" />
                        <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: '#4B5563', fontSize: 11 }}>
                            {commodityName}
                        </Text>
                    </View>
                </View>

                {/* Party Column */}
                <View style={{ width: '50%', paddingLeft: 10 }}>
                    <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.7, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6, fontSize: 10 }}>
                        Party Name
                    </Text>
                    <Text style={{ ...FONTS.fontMedium, color: COLORS.dark, fontSize: 13, fontWeight: '600', marginTop: 2 }} numberOfLines={2}>
                        {partyName}
                    </Text>
                </View>

                {/* Upload Type Column */}
                <View style={{ width: '50%', paddingRight: 10 }}>
                    <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.7, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6, fontSize: 10 }}>
                        Upload Type
                    </Text>
                    <View style={{
                        backgroundColor: data.upload_type === 'upload' ? '#EFF6FF' : '#F0FDF4',
                        borderWidth: 1,
                        borderColor: data.upload_type === 'upload' ? '#DBEAFE' : '#DCFCE7',
                        borderRadius: 10,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        alignSelf: 'flex-start',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 5
                    }}>
                        <Feather
                            name={data.upload_type === 'upload' ? 'upload-cloud' : 'edit-3'}
                            size={11}
                            color={data.upload_type === 'upload' ? '#1E40AF' : '#15803D'}
                        />
                        <Text style={{
                            ...FONTS.fontXs,
                            fontWeight: '700',
                            color: data.upload_type === 'upload' ? '#1E40AF' : '#15803D',
                            fontSize: 11
                        }}>
                            {data.upload_type === 'upload' ? 'File Upload' : 'Prepare Table'}
                        </Text>
                    </View>
                </View>

                {/* Created Column */}
                <View style={{ width: '50%', paddingLeft: 10 }}>
                    <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.7, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6, fontSize: 10 }}>
                        Created
                    </Text>
                    <Text style={{ ...FONTS.fontMedium, color: COLORS.dark, fontSize: 13, fontWeight: '600', marginTop: 2 }}>
                        {formattedDate}
                    </Text>
                </View>
            </View>

            {/* Divider line before buttons */}
            <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginVertical: 12 }} />

            {/* Action Buttons Row */}
            <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => onView(data)}
                    style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: COLORS.white,
                        borderWidth: 1,
                        borderColor: COLORS.borderColor,
                        borderRadius: 10,
                        paddingVertical: 10,
                        gap: 6,
                    }}
                >
                    <Feather name="eye" size={16} color={COLORS.text} />
                    <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.text, fontSize: 13 }}>View</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => onDelete(data)}
                    style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: '#FEE2E2',
                        borderWidth: 1,
                        borderColor: '#FCA5A5',
                        borderRadius: 10,
                        paddingVertical: 10,
                        gap: 6,
                    }}
                >
                    <Feather name="trash-2" size={16} color="#DC2626" />
                    <Text style={{ ...FONTS.font, fontWeight: '600', color: '#DC2626', fontSize: 13 }}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const AllQualityandRebate = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editFormData, setEditFormData] = useState(null);
    const [searchText, setSearchText] = useState('');
    const [fullScreenImageVisible, setFullScreenImageVisible] = useState(false);
    const [downloadUrl, setDownloadUrl] = useState('');
    const [isImageLoading, setIsImageLoading] = useState(false);
    const [alertConfig, setAlertConfig] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'info',
        onConfirm: () => { },
        onCancel: () => { },
        confirmText: '',
    });

    const { schedules, isLoading, error, isDeleting, deleteSuccess, deleteError } = useSelector(state => state.allQualityandRebate);
    const { parties = [] } = useSelector(state => state.allParty);
    const { categories = [] } = useSelector(state => state.addQualityandRebate);

    useEffect(() => {
        dispatch(getAllSchedulesRequest());
        dispatch(getAllPartiesRequest('active'));
        dispatch(getCategoriesRequest());
    }, [dispatch]);

    useEffect(() => {
        if (deleteSuccess) {
            setAlertConfig({
                visible: true,
                title: 'Success',
                message: 'Schedule deleted successfully',
                type: 'success',
                onConfirm: () => {
                    setAlertConfig(prev => ({ ...prev, visible: false }));
                    dispatch(resetDeleteSchedule());
                    closeModal();
                }
            });
        }

        if (deleteError) {
            setAlertConfig({
                visible: true,
                title: 'Error',
                message: deleteError || 'Failed to delete schedule',
                type: 'error',
                onConfirm: () => {
                    setAlertConfig(prev => ({ ...prev, visible: false }));
                    dispatch(resetDeleteSchedule());
                }
            });
        }
    }, [deleteSuccess, deleteError, dispatch]);

    const slideAnim = useRef(new Animated.Value(width)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const openModal = async (item) => {
        setSelectedItem(item);
        setModalVisible(true);
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 350,
                useNativeDriver: true,
                easing: Easing.out(Easing.cubic),
            }),
            Animated.timing(fadeAnim, {
                toValue: 0.6,
                duration: 350,
                useNativeDriver: true,
            }),
        ]).start();

        if (item?.upload_type === 'upload' && item?.file_path) {
            setIsImageLoading(true);
            setDownloadUrl('');
            try {
                const response = await axiosInstance.get('/download-url', {
                    params: {
                        file_path: item.file_path,
                        path: item.file_path
                    }
                });
                if (response.data && response.data.success && response.data.download_url) {
                    setDownloadUrl(response.data.download_url);
                }
            } catch (err) {
                console.error('Error fetching download URL:', err);
            } finally {
                setIsImageLoading(false);
            }
        }
    };

    const closeModal = () => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: width,
                duration: 300,
                useNativeDriver: true,
                easing: Easing.in(Easing.cubic),
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start(() => {
            setModalVisible(false);
            setSelectedItem(null);
            setIsEditing(false);
            setEditFormData(null);
            setDownloadUrl('');
        });
    };

    const getDisplayImageUri = () => {
        if (!selectedItem?.file_path) return '';
        if (selectedItem.file_path.startsWith('http://') || selectedItem.file_path.startsWith('https://') || selectedItem.file_path.startsWith('file://')) {
            return selectedItem.file_path;
        }
        return downloadUrl || getAbsoluteFileUrl(selectedItem.file_path);
    };

    const handleEdit = () => {
        setIsEditing(true);
        setEditFormData({
            ...selectedItem,
            schedule_name: selectedItem.schedule_name,
            upload_type: selectedItem.upload_type,
        });
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditFormData(null);
    };

    const handleSave = () => {
        if (!editFormData) return;
        dispatch(updateScheduleRequest(editFormData));
        setSelectedItem({ ...editFormData });
        setIsEditing(false);
    };

    const handleInputChange = (key, value) => {
        setEditFormData(prev => ({ ...prev, [key]: value }));
    };

    const handleDelete = () => {
        if (!selectedItem?.id) return;
        setAlertConfig({
            visible: true,
            title: 'Delete Schedule',
            message: 'Are you sure you want to delete this schedule?',
            type: 'confirm',
            confirmText: 'Delete',
            onConfirm: () => {
                setAlertConfig(prev => ({ ...prev, visible: false }));
                dispatch(deleteScheduleRequest(selectedItem.id));
            },
            onCancel: () => {
                setAlertConfig(prev => ({ ...prev, visible: false }));
            }
        });
    };

    const handleDeleteSchedule = (item) => {
        if (!item?.id) return;
        setAlertConfig({
            visible: true,
            title: 'Delete Schedule',
            message: `Are you sure you want to delete "${item.schedule_name || 'Unnamed Schedule'}"?`,
            type: 'confirm',
            confirmText: 'Delete',
            onConfirm: () => {
                setAlertConfig(prev => ({ ...prev, visible: false }));
                dispatch(deleteScheduleRequest(item.id));
            },
            onCancel: () => {
                setAlertConfig(prev => ({ ...prev, visible: false }));
            }
        });
    };



    const filteredSchedules = schedules.filter(item => {
        if (!searchText) return true;
        const query = searchText.toLowerCase();

        const partyName = item.party_name || item.party?.party_name ||
            parties.find(p => p.id === item.party_id)?.party_name ||
            '';
        const commodityName = item.category?.category_name || item.commodity?.category_name ||
            categories.find(c => c.id === item.commodity_id)?.category_name ||
            '';

        const name = (item.schedule_name || '').toLowerCase();
        const id = (item.schedule_id || item.id || '').toString().toLowerCase();
        const party = partyName.toLowerCase();
        const commodity = commodityName.toLowerCase();

        return name.includes(query) ||
            id.includes(query) ||
            party.includes(query) ||
            commodity.includes(query);
    });

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'All Quality and Rebate'}
            />
            <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
                <View style={GlobalStyleSheet.container}>

                    {/* Search Box */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                        <View style={{
                            flex: 1,
                            backgroundColor: COLORS.white,
                            borderRadius: SIZES.radius,
                            paddingHorizontal: 15,
                            height: 48,
                            flexDirection: 'row',
                            alignItems: 'center',
                            borderWidth: 1,
                            borderColor: COLORS.borderColor,
                            shadowColor: "rgba(0,0,0,0.5)",
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.1,
                            shadowRadius: 4,
                            elevation: 2,
                        }}>
                            <Feather name="search" size={20} color={COLORS.text} />
                            <TextInput
                                style={{ ...FONTS.font, color: COLORS.title, flex: 1, marginLeft: 10, height: '100%' }}
                                placeholder="Search by name, ID..."
                                placeholderTextColor={COLORS.text}
                                value={searchText}
                                onChangeText={setSearchText}
                            />
                            {searchText.length > 0 && (
                                <TouchableOpacity onPress={() => setSearchText('')}>
                                    <Feather name="x" size={18} color={COLORS.textLight} />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>

                    {isLoading ? (
                        <View style={{ paddingVertical: 50, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Loading schedules...</Text>
                        </View>
                    ) : error ? (
                        <View style={{ paddingVertical: 50, alignItems: 'center' }}>
                            <Feather name="alert-circle" size={48} color={COLORS.danger} />
                            <Text style={{ ...FONTS.font, color: COLORS.danger, marginTop: 10 }}>{error}</Text>
                        </View>
                    ) : filteredSchedules.length === 0 ? (
                        <View style={{ paddingVertical: 80, alignItems: 'center', justifyContent: 'center' }}>
                            <View style={{
                                height: 100,
                                width: 100,
                                backgroundColor: '#F8F9FA',
                                borderRadius: 50,
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: 20,
                                borderWidth: 1.5,
                                borderColor: '#EAEAEA'
                            }}>
                                <Feather name={searchText ? "search" : "clipboard"} size={42} color={'#A0A0A0'} />
                            </View>
                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 18, marginBottom: 8 }}>
                                {searchText ? "No matches found" : "No Schedules Yet"}
                            </Text>
                            <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', paddingHorizontal: 40, lineHeight: 22 }}>
                                {searchText 
                                    ? "We couldn't find any schedules matching your search. Try adjusting your keywords."
                                    : "You haven't created any quality and rebate schedules yet. Tap the '+' button to get started."}
                            </Text>
                        </View>
                    ) : (
                        filteredSchedules.map((data, index) => {
                            const partyName = data.party_name || data.party?.party_name ||
                                parties.find(p => p.id === data.party_id)?.party_name ||
                                'N/A';
                            const commodityName = data.category?.category_name || data.commodity?.category_name ||
                                categories.find(c => c.id === data.commodity_id)?.category_name ||
                                'N/A';

                            return (
                                <ScheduleCard
                                    key={data.id || index}
                                    data={data}
                                    partyName={partyName}
                                    commodityName={commodityName}
                                    onView={openModal}
                                    onDelete={handleDeleteSchedule}
                                />
                            )
                        })
                    )}
                </View>
            </ScrollView>

            <View style={{ position: 'absolute', bottom: 30, right: 30 }}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('AddQualityandRebate')}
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
                        padding: 0,
                        overflow: 'hidden',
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
                        {selectedItem ? (
                            <View>
                                {/* Modal Header Banner */}
                                <View style={{
                                    backgroundColor: COLORS.primary,
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    paddingHorizontal: 20,
                                    paddingVertical: 18,
                                    borderTopLeftRadius: 24,
                                    borderTopRightRadius: 24,
                                    shadowColor: "#000",
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: 0.1,
                                    shadowRadius: 4,
                                    elevation: 3,
                                }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                        <View
                                            style={{
                                                height: 44,
                                                width: 44,
                                                borderRadius: 12,
                                                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 12,
                                            }}
                                        >
                                            <Feather name="clipboard" size={20} color={COLORS.white} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={{ ...FONTS.h5, color: COLORS.white, fontSize: 16, fontWeight: '700' }} numberOfLines={1}>
                                                {selectedItem.schedule_name || 'Unnamed Schedule'}
                                            </Text>
                                            <Text style={{ ...FONTS.fontXs, color: 'rgba(255, 255, 255, 0.8)', fontWeight: '600', marginTop: 2 }}>
                                                {selectedItem.schedule_id || `ID: ${selectedItem.id}`}
                                            </Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity
                                        onPress={closeModal}
                                        style={{
                                            height: 32,
                                            width: 32,
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                            borderRadius: 16
                                        }}
                                    >
                                        <Feather name="x" size={18} color={COLORS.white} />
                                    </TouchableOpacity>
                                </View>

                                {/* Modal Content Body */}
                                <View style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 24 }}>
                                    {/* 2x2 Grid of details */}
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, marginBottom: 16 }}>
                                        {/* Card 1: Schedule ID */}
                                        <View style={{
                                            width: '48%',
                                            backgroundColor: '#F8FAFC',
                                            borderColor: '#E2E8F0',
                                            borderWidth: 1,
                                            borderLeftWidth: 3,
                                            borderLeftColor: '#6366F1',
                                            borderRadius: 12,
                                            padding: 12,
                                        }}>
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#64748B', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 9 }}>
                                                    Schedule ID
                                                </Text>
                                                <Feather name="hash" size={11} color="#6366F1" />
                                            </View>
                                            <Text style={{ ...FONTS.fontBold, color: '#0F172A', fontSize: 12, marginTop: 2 }} numberOfLines={2}>
                                                {selectedItem.schedule_id || 'N/A'}
                                            </Text>
                                        </View>

                                        {/* Card 2: Commodity / Category */}
                                        <View style={{
                                            width: '48%',
                                            backgroundColor: '#FAF5FF',
                                            borderColor: '#E9D5FF',
                                            borderWidth: 1,
                                            borderLeftWidth: 3,
                                            borderLeftColor: '#A855F7',
                                            borderRadius: 12,
                                            padding: 12,
                                        }}>
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#7E22CE', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 9 }}>
                                                    Category
                                                </Text>
                                                <Feather name="tag" size={11} color="#A855F7" />
                                            </View>
                                            <Text style={{ ...FONTS.fontBold, color: '#581C87', fontSize: 12, marginTop: 2 }} numberOfLines={2}>
                                                {
                                                    selectedItem?.category?.category_name ||
                                                    selectedItem?.commodity?.category_name ||
                                                    categories.find(c => c.id === selectedItem?.commodity_id)?.category_name ||
                                                    selectedItem?.commodity_id?.toString() || 'N/A'
                                                }
                                            </Text>
                                        </View>

                                        {/* Card 3: Party */}
                                        <View style={{
                                            width: '48%',
                                            backgroundColor: '#EFF6FF',
                                            borderColor: '#BFDBFE',
                                            borderWidth: 1,
                                            borderLeftWidth: 3,
                                            borderLeftColor: '#3B82F6',
                                            borderRadius: 12,
                                            padding: 12,
                                        }}>
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#1D4ED8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 9 }}>
                                                    Party
                                                </Text>
                                                <Feather name="user" size={11} color="#3B82F6" />
                                            </View>
                                            <Text style={{ ...FONTS.fontBold, color: '#1E3A8A', fontSize: 12, marginTop: 2 }} numberOfLines={2}>
                                                {
                                                    selectedItem?.party_name ||
                                                    selectedItem?.party?.party_name ||
                                                    parties.find(p => p.id === selectedItem?.party_id)?.party_name ||
                                                    'N/A'
                                                }
                                            </Text>
                                        </View>

                                        {/* Card 4: Upload Type */}
                                        <View style={{
                                            width: '48%',
                                            backgroundColor: '#ECFDF5',
                                            borderColor: '#A7F3D0',
                                            borderWidth: 1,
                                            borderLeftWidth: 3,
                                            borderLeftColor: '#10B981',
                                            borderRadius: 12,
                                            padding: 12,
                                        }}>
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#047857', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 9 }}>
                                                    Upload Type
                                                </Text>
                                                <Feather name={selectedItem?.upload_type === 'upload' ? 'upload-cloud' : 'edit-3'} size={11} color="#10B981" />
                                            </View>
                                            <View style={{
                                                backgroundColor: '#D1FAE5',
                                                borderRadius: 20,
                                                paddingHorizontal: 8,
                                                paddingVertical: 2,
                                                alignSelf: 'flex-start',
                                                marginTop: 3,
                                            }}>
                                                <Text style={{ ...FONTS.fontXs, color: '#065F46', fontWeight: '800', fontSize: 10 }}>
                                                    {selectedItem?.upload_type === 'upload' ? 'File Upload' :
                                                        selectedItem?.upload_type === 'manual' ? 'Prepare Table' :
                                                            selectedItem?.upload_type || 'N/A'}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>

                                    {/* Attachment Section */}
                                    {selectedItem?.upload_type === 'upload' && selectedItem?.file_path ? (
                                        <View style={{ marginBottom: 20 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.7, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, fontSize: 10 }}>
                                                Attachment Preview
                                            </Text>
                                            <TouchableOpacity
                                                activeOpacity={0.9}
                                                onPress={() => setFullScreenImageVisible(true)}
                                                style={{
                                                    borderWidth: 1,
                                                    borderColor: '#E2E8F0',
                                                    borderRadius: 16,
                                                    overflow: 'hidden',
                                                    backgroundColor: '#F8FAFC',
                                                    height: 200,
                                                    justifyContent: 'center',
                                                    alignItems: 'center',
                                                    position: 'relative',
                                                    shadowColor: "#000",
                                                    shadowOffset: { width: 0, height: 2 },
                                                    shadowOpacity: 0.05,
                                                    shadowRadius: 5,
                                                    elevation: 2,
                                                }}
                                            >
                                                {isImageLoading ? (
                                                    <View style={{ alignItems: 'center', gap: 8 }}>
                                                        <ActivityIndicator size="small" color={COLORS.primary} />
                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.6 }}>Securing connection...</Text>
                                                    </View>
                                                ) : getDisplayImageUri() ? (
                                                    <>
                                                        <Image
                                                            source={{ uri: getDisplayImageUri() }}
                                                            style={{ width: '100%', height: '100%' }}
                                                            resizeMode="cover"
                                                        />
                                                        <View style={{
                                                            position: 'absolute',
                                                            bottom: 12,
                                                            right: 12,
                                                            backgroundColor: 'rgba(15, 23, 42, 0.75)',
                                                            paddingHorizontal: 12,
                                                            paddingVertical: 6,
                                                            borderRadius: 20,
                                                            flexDirection: 'row',
                                                            alignItems: 'center',
                                                            gap: 6,
                                                            shadowColor: "#000",
                                                            shadowOffset: { width: 0, height: 1 },
                                                            shadowOpacity: 0.2,
                                                            shadowRadius: 2,
                                                            elevation: 3,
                                                        }}>
                                                            <Feather name="maximize-2" size={11} color={COLORS.white} />
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.white, fontWeight: '700', fontSize: 10, letterSpacing: 0.3 }}>
                                                                Tap to zoom
                                                            </Text>
                                                        </View>
                                                    </>
                                                ) : (
                                                    <View style={{ alignItems: 'center', gap: 5 }}>
                                                        <Feather name="alert-triangle" size={20} color="#EF4444" style={{ opacity: 0.7 }} />
                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.5 }}>Failed to load image</Text>
                                                    </View>
                                                )}
                                            </TouchableOpacity>
                                        </View>
                                    ) : null}

                                    {/* Manual Details Section */}
                                    {selectedItem?.upload_type === 'manual' && selectedItem?.details && selectedItem.details.length > 0 ? (
                                        <View style={{ marginBottom: 20 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.7, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10, fontSize: 10 }}>
                                                Schedule Details
                                            </Text>
                                            <ScrollView style={{ maxHeight: 180 }} nestedScrollEnabled={true} showsVerticalScrollIndicator={false}>
                                                {selectedItem.details.map((detail, index) => (
                                                    <View key={detail.id || index} style={{
                                                        backgroundColor: '#F8FAFC',
                                                        borderColor: '#E2E8F0',
                                                        borderWidth: 1,
                                                        borderRadius: 14,
                                                        padding: 12,
                                                        marginBottom: 10,
                                                        flexDirection: 'row',
                                                        alignItems: 'center',
                                                        gap: 12,
                                                        shadowColor: "#000",
                                                        shadowOffset: { width: 0, height: 1 },
                                                        shadowOpacity: 0.02,
                                                        shadowRadius: 3,
                                                        elevation: 1,
                                                    }}>
                                                        {/* Number Badge */}
                                                        <View style={{
                                                            width: 28,
                                                            height: 28,
                                                            borderRadius: 14,
                                                            backgroundColor: COLORS.primaryLight,
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                        }}>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.primary, fontWeight: '700', fontSize: 11 }}>
                                                                {String(index + 1).padStart(2, '0')}
                                                            </Text>
                                                        </View>

                                                        {/* Details */}
                                                        <View style={{ flex: 1 }}>
                                                            <Text style={{ ...FONTS.fontMedium, color: COLORS.title, fontWeight: '700', marginBottom: 6, fontSize: 13 }}>
                                                                {detail.description || `Parameter Specification`}
                                                            </Text>
                                                            <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
                                                                <View style={{
                                                                    backgroundColor: '#EFF6FF',
                                                                    paddingHorizontal: 8,
                                                                    paddingVertical: 3,
                                                                    borderRadius: 6,
                                                                    borderColor: '#BFDBFE',
                                                                    borderWidth: 0.5,
                                                                }}>
                                                                    <Text style={{ ...FONTS.fontXs, color: '#1E40AF', fontSize: 10, fontWeight: '600' }}>
                                                                        Limit: <Text style={{ fontWeight: '800' }}>{detail.parameters_limit || '-'}</Text>
                                                                    </Text>
                                                                </View>
                                                                <View style={{
                                                                    backgroundColor: '#FDF2F8',
                                                                    paddingHorizontal: 8,
                                                                    paddingVertical: 3,
                                                                    borderRadius: 6,
                                                                    borderColor: '#FBCFE8',
                                                                    borderWidth: 0.5,
                                                                }}>
                                                                    <Text style={{ ...FONTS.fontXs, color: '#9D174D', fontSize: 10, fontWeight: '600' }}>
                                                                        Rebate: <Text style={{ fontWeight: '800' }}>{detail.rebate_schedule || '-'}</Text>
                                                                    </Text>
                                                                </View>
                                                            </View>
                                                        </View>
                                                    </View>
                                                ))}
                                            </ScrollView>
                                        </View>
                                    ) : null}

                                    {/* Metadata Footer */}
                                    <View style={{
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                        backgroundColor: '#FAFAFA',
                                        padding: 12,
                                        borderRadius: 12,
                                        borderWidth: 1,
                                        borderColor: '#F1F5F9',
                                    }}>
                                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                            <Feather name="calendar" size={14} color="#64748B" />
                                            <View>
                                                <Text style={{ ...FONTS.fontXs, color: '#64748B', fontWeight: '700', textTransform: 'uppercase', fontSize: 8, letterSpacing: 0.2 }}>
                                                    Created
                                                </Text>
                                                <Text style={{ ...FONTS.fontMedium, color: '#334155', fontSize: 10, fontWeight: '600', marginTop: 1 }}>
                                                    {formatDateTime(selectedItem.created_at || selectedItem.createdAt)}
                                                </Text>
                                            </View>
                                        </View>
                                        <View style={{ width: 1, backgroundColor: '#E2E8F0', marginHorizontal: 8 }} />
                                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 8 }}>
                                            <Feather name="clock" size={14} color="#64748B" />
                                            <View>
                                                <Text style={{ ...FONTS.fontXs, color: '#64748B', fontWeight: '700', textTransform: 'uppercase', fontSize: 8, letterSpacing: 0.2 }}>
                                                    Last Updated
                                                </Text>
                                                <Text style={{ ...FONTS.fontMedium, color: '#334155', fontSize: 10, fontWeight: '600', marginTop: 1 }}>
                                                    {formatDateTime(selectedItem.updated_at || selectedItem.updatedAt)}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        ) : (
                            <View style={{ padding: 20, alignItems: 'center' }}>
                                <Text style={{ ...FONTS.font, color: COLORS.text }}>No data selected</Text>
                            </View>
                        )}
                    </Animated.View>
                </View>
            </Modal>

            {/* Fullscreen Image Preview Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={fullScreenImageVisible}
                onRequestClose={() => setFullScreenImageVisible(false)}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.9)',
                    justifyContent: 'center',
                    alignItems: 'center'
                }}>
                    <TouchableOpacity
                        style={{
                            position: 'absolute',
                            top: 40,
                            right: 20,
                            zIndex: 10,
                            padding: 12,
                            backgroundColor: 'rgba(0,0,0,0.5)',
                            borderRadius: 25
                        }}
                        onPress={() => setFullScreenImageVisible(false)}
                    >
                        <Feather name="x" size={24} color={COLORS.white} />
                    </TouchableOpacity>
                    {selectedItem?.file_path && getDisplayImageUri() ? (
                        <Image
                            source={{ uri: getDisplayImageUri() }}
                            style={{ width: '100%', height: '80%' }}
                            resizeMode="contain"
                        />
                    ) : null}
                </View>
            </Modal>
            <CustomAlert
                visible={alertConfig.visible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onConfirm={alertConfig.onConfirm}
                onCancel={alertConfig.onCancel}
                confirmText={alertConfig.confirmText}
            />
        </SafeAreaView>
    );
};

export default AllQualityandRebate;
