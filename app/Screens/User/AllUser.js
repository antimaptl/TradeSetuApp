
import React, { useState, useRef, useEffect } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Modal, TouchableWithoutFeedback, Animated, Dimensions, Easing, Alert, ActivityIndicator, RefreshControl, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useDispatch, useSelector } from 'react-redux';
import ConfirmModal from '../../components/Modal/ConfirmModal';
import { getAllUsersRequest, deleteUserRequest, clearAllUserError, updateUserRequest, clearAllUserMessage } from '../../store/slices/user/allUser';
import { showAlert } from '../../store/slices/alert/alertSlice';
import FloatingButton from '../../components/Button/FloatingButton';

const { width } = Dimensions.get('window');

const EditableDetailItem = ({ label, value, field, fullWidth = false, editable = true, isEditing, editFormData, handleInputChange, type = 'text', options = [] }) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    if (isEditing && editable && field) {
        return (
            <View style={{ marginBottom: 18, width: fullWidth ? '100%' : '48%', zIndex: isDropdownOpen ? 1000 : 1 }}>
                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 8, opacity: 0.7 }}>{label}</Text>

                {type === 'dropdown' ? (
                    <View>
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => setIsDropdownOpen(!isDropdownOpen)}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                backgroundColor: '#FAFAFA',
                                borderWidth: 1,
                                borderColor: COLORS.borderColor,
                                borderRadius: 8,
                                paddingHorizontal: 12,
                                paddingVertical: 12,
                                height: 45
                            }}
                        >
                            <Text style={{ ...FONTS.font, color: COLORS.title }}>{editFormData?.[field] || 'Select'}</Text>
                            <Feather name={isDropdownOpen ? "chevron-up" : "chevron-down"} size={18} color={COLORS.text} />
                        </TouchableOpacity>

                        {isDropdownOpen && (
                            <View style={{
                                position: 'absolute',
                                top: 46,
                                left: 0,
                                right: 0,
                                backgroundColor: COLORS.white,
                                borderWidth: 1,
                                borderColor: COLORS.borderColor,
                                borderRadius: 8,
                                shadowColor: "#000",
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: 0.1,
                                shadowRadius: 4,
                                elevation: 5,
                                zIndex: 1001 // Ensure it's above other elements
                            }}>
                                {options.map((option, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={{
                                            paddingVertical: 10,
                                            paddingHorizontal: 12,
                                            borderBottomWidth: index === options.length - 1 ? 0 : 1,
                                            borderBottomColor: '#f0f0f0'
                                        }}
                                        onPress={() => {
                                            handleInputChange(field, option);
                                            setIsDropdownOpen(false);
                                        }}
                                    >
                                        <Text style={{ ...FONTS.font, color: option === editFormData?.[field] ? COLORS.primary : COLORS.title }}>{option}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>
                ) : (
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
                        keyboardType={field === 'phone' ? 'phone-pad' : 'default'}
                    />
                )}
            </View>
        );
    }

    return (
        <View style={{ marginBottom: 18, width: fullWidth ? '100%' : '48%', zIndex: 1 }}>
            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 6, opacity: 0.7 }}>{label}</Text>
            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{value}</Text>
        </View>
    );
};

const AllUser = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { users, isLoading, error, message } = useSelector((state) => state.allUser);

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editFormData, setEditFormData] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteUserId, setDeleteUserId] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    const openModal = (item) => {
        setSelectedItem(item);
        setIsEditing(false);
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
            setSelectedItem(null);
            setIsEditing(false);
            setEditFormData(null);
        });
    };

    // Fetch users on mount
    useEffect(() => {
        dispatch(getAllUsersRequest());
    }, [dispatch]);

    // Handle success message
    useEffect(() => {
        if (message) {
            dispatch(showAlert({
                title: 'Success',
                message: message,
                type: 'success',
                onConfirm: () => {
                    dispatch(clearAllUserMessage());
                    closeModal();
                }
            }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [message, dispatch]);

    // Handle error
    useEffect(() => {
        if (error) {
            dispatch(showAlert({
                title: 'Error',
                message: error,
                type: 'error',
                onConfirm: () => {
                    dispatch(clearAllUserError());
                }
            }));
        }
    }, [error, dispatch]);

    // Refresh handler
    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getAllUsersRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Delete handler
    const handleDelete = (userId) => {
        if (!userId) {
            dispatch(showAlert({
                title: 'Error',
                message: 'Invalid user ID',
                type: 'error',
            }));
            return;
        }

        setDeleteUserId(userId);
        setShowDeleteModal(true);
    };

    const handleEdit = () => {
        setIsEditing(true);
        setEditFormData({ ...selectedItem });
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditFormData(null);
    };

    const handleSave = () => {
        if (!editFormData) return;
        dispatch(updateUserRequest(editFormData));
        setSelectedItem({ ...editFormData });
        setIsEditing(false);
    };

    const handleInputChange = (key, value) => {
        setEditFormData(prev => ({ ...prev, [key]: value }));
    };

    // Icon mapping based on role
    const getUserIcon = (role) => {
        switch (role?.toLowerCase()) {
            case 'admin':
                return { icon: 'shield', color: '#FFF7E6', iconColor: '#FFB020' };
            case 'manager':
                return { icon: 'briefcase', color: '#E6F2F7', iconColor: '#5388D8' };
            case 'user':
                return { icon: 'user', color: '#E0F5F1', iconColor: '#00BA88' };
            default:
                return { icon: 'user', color: '#E0F5F1', iconColor: '#00BA88' };
        }
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB');
    };

    // Get entity names from associated_entities
    const getEntityNames = (associatedEntities) => {
        if (!associatedEntities) return '-';
        if (Array.isArray(associatedEntities)) {
            if (associatedEntities.length === 0) return '-';
            return associatedEntities.map(e => e.entity_name || e).join(', ');
        }
        return associatedEntities;
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Company Users List'}
            />
            {isLoading && users.length === 0 ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Loading users...</Text>
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={{ paddingBottom: 20 }}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[COLORS.primary]}
                        />
                    }
                >
                    <View style={GlobalStyleSheet.container}>
                        {users.length === 0 ? (
                            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60 }}>
                                <Feather name="users" size={60} color={COLORS.text} style={{ opacity: 0.3, marginBottom: 15 }} />
                                <Text style={{ ...FONTS.h6, color: COLORS.text, opacity: 0.6 }}>No users found</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.text, opacity: 0.5, marginTop: 5 }}>Add your first user to get started</Text>
                            </View>
                        ) : (
                            users.map((data, index) => {
                                const iconData = getUserIcon(data.role);
                                return (
                                    <TouchableOpacity
                                        key={data.id || index}
                                        activeOpacity={0.8}
                                        onPress={() => openModal(data)}
                                        style={{
                                            ...GlobalStyleSheet.card,
                                            padding: 15,
                                            marginBottom: 10,
                                            ...GlobalStyleSheet.shadow,
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            borderRadius: 12,
                                        }}
                                    >
                                        <View
                                            style={{
                                                height: 45,
                                                width: 45,
                                                borderRadius: 10,
                                                backgroundColor: iconData.color,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 15,
                                            }}
                                        >
                                            <Feather name={iconData.icon} size={22} color={iconData.iconColor} />
                                        </View>

                                        <View style={{ flex: 1 }}>
                                            <Text style={{ ...FONTS.h6, marginBottom: 2 }}>{data.name}</Text>
                                            <Text style={{ ...FONTS.font, fontSize: 13, color: COLORS.text }}>{data.role}</Text>
                                        </View>

                                        <View style={{ alignItems: 'flex-end' }}>
                                            <Text style={{ ...FONTS.font, fontSize: 13, color: COLORS.text, textAlign: 'right' }}>
                                                {data.email}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                );
                            })
                        )}
                    </View>
                </ScrollView>
            )}

            <FloatingButton onPress={() => navigation.navigate('AddUser')} />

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
                        {selectedItem && (
                            <View>
                                {/* Modal Header */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                        <View
                                            style={{
                                                height: 54,
                                                width: 54,
                                                borderRadius: 16,
                                                backgroundColor: getUserIcon(selectedItem.role).color,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 15,
                                            }}
                                        >
                                            <Feather name={getUserIcon(selectedItem.role).icon} size={26} color={getUserIcon(selectedItem.role).iconColor} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            {isEditing ? (
                                                <TextInput
                                                    style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18, borderBottomWidth: 1, borderBottomColor: COLORS.primary, paddingBottom: 2 }}
                                                    value={editFormData?.name}
                                                    onChangeText={(text) => handleInputChange('name', text)}
                                                />
                                            ) : (
                                                <Text style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18 }}>{selectedItem.name}</Text>
                                            )}

                                            {isEditing ? (
                                                <View style={{ marginTop: 2 }}>
                                                    {/* Role is handled in main grid, but we show static here for editing or maybe hide? 
                                                        Let's just show text here and editable in grid for better UX or make this a quick edit.
                                                        User asked for role dropdown. Let's put the Role dropdown in the main grid below.
                                                        So here we just show the static role or keeping it simple.
                                                    */}
                                                    <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600' }}>
                                                        {editFormData?.role}
                                                    </Text>
                                                </View>
                                            ) : (
                                                <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600', marginTop: 2 }}>
                                                    {selectedItem.role}
                                                </Text>
                                            )}
                                        </View>
                                    </View>
                                    <TouchableOpacity
                                        onPress={closeModal}
                                        style={{
                                            height: 36,
                                            width: 36,
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            backgroundColor: COLORS.background,
                                            borderRadius: 18
                                        }}
                                    >
                                        <Feather name="x" size={20} color={COLORS.title} />
                                    </TouchableOpacity>
                                </View>

                                {/* Divider */}
                                <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginBottom: 25 }} />

                                {/* Details Grid */}
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', zIndex: 10 }}>
                                    <EditableDetailItem
                                        label="Role"
                                        value={selectedItem?.role || '-'}
                                        field="role"
                                        isEditing={isEditing}
                                        editFormData={editFormData}
                                        handleInputChange={handleInputChange}
                                        type="dropdown"
                                        options={['Admin', 'Manager', 'User', 'Employee']}
                                    />
                                    <EditableDetailItem
                                        label="Phone Number"
                                        value={selectedItem?.phone || '-'}
                                        field="phone"
                                        isEditing={isEditing}
                                        editFormData={editFormData}
                                        handleInputChange={handleInputChange}
                                    />
                                    <EditableDetailItem
                                        label="Email Address"
                                        value={selectedItem?.email || '-'}
                                        field="email"
                                        fullWidth
                                        isEditing={isEditing}
                                        editFormData={editFormData}
                                        handleInputChange={handleInputChange}
                                    />
                                    <EditableDetailItem
                                        label="Joined Date"
                                        value={formatDate(selectedItem?.createdAt)}
                                        editable={false}
                                        isEditing={isEditing}
                                    />
                                    <EditableDetailItem
                                        label="Assigned Entities"
                                        value={getEntityNames(selectedItem?.associated_entities)}
                                        fullWidth
                                        editable={false}
                                        isEditing={isEditing}
                                    />
                                </View>

                                {/* Actions */}
                                <View style={{ flexDirection: 'row', gap: 15, marginTop: 10, zIndex: 0 }}>
                                    {isEditing ? (
                                        <>
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                style={{
                                                    flex: 1,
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
                                                onPress={handleSave}
                                            >
                                                <Feather name="check" size={18} color={COLORS.white} />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Save Changes</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                style={{
                                                    flex: 1,
                                                    backgroundColor: '#F3F4F6',
                                                    borderRadius: 14,
                                                    paddingVertical: 14,
                                                    alignItems: 'center',
                                                    flexDirection: 'row',
                                                    justifyContent: 'center',
                                                    gap: 8,
                                                }}
                                                onPress={handleCancelEdit}
                                            >
                                                <Feather name="x" size={18} color={COLORS.text} />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.text, fontSize: 15 }}>Cancel</Text>
                                            </TouchableOpacity>
                                        </>
                                    ) : (
                                        <>
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                style={{
                                                    flex: 1,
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
                                                onPress={handleEdit}
                                            >
                                                <Feather name="edit-2" size={18} color={COLORS.white} />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Edit</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                style={{
                                                    flex: 1,
                                                    backgroundColor: '#fee2e2',
                                                    borderRadius: 14,
                                                    paddingVertical: 14,
                                                    alignItems: 'center',
                                                    flexDirection: 'row',
                                                    justifyContent: 'center',
                                                    gap: 8,
                                                }}
                                                onPress={() => handleDelete(selectedItem.id)}
                                            >
                                                <Feather name="trash-2" size={18} color="#ef4444" />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: '#ef4444', fontSize: 15 }}>Delete</Text>
                                            </TouchableOpacity>
                                        </>
                                    )}
                                </View>
                            </View>
                        )}
                    </Animated.View>
                </View>
            </Modal>

            <ConfirmModal
                visible={showDeleteModal}
                status="delete"
                title="Delete User"
                message="Are you sure you want to delete this user? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                onCancel={() => {
                    setShowDeleteModal(false);
                    setDeleteUserId(null);
                }}
                onConfirm={() => {
                    dispatch(deleteUserRequest(deleteUserId));
                    setShowDeleteModal(false);
                    setDeleteUserId(null);
                    closeModal();
                }}
            />
        </SafeAreaView>
    );
};

export default AllUser;
