import React, { useState, useEffect } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FeatherIcon from 'react-native-vector-icons/Feather';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import ConfirmModal from '../../components/Modal/ConfirmModal';
import UserAvatar from '../../components/UserAvatar';
import LinearGradient from 'react-native-linear-gradient';
import axiosInstance from '../../services/api/axiosInstance';
import { COMPANY_USER_ENDPOINTS } from '../../constants/apiEndpoints';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import moment from 'moment';
import { useDispatch, useSelector } from 'react-redux';
import { logoutRequest, resetLogout } from '../../store/slices/auth/logout';

const Profile = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const { isAuthenticated } = useSelector((state) => state.auth);
    const { isLoading: isLoggingOut } = useSelector((state) => state.logout);

    const [profileData, setProfileData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Change password modal
    const [modalVisible, setModalVisible] = useState(false);
    const [showPass, setShowPass] = useState({ current: false, new: false, confirm: false });
    const [passData, setPassData] = useState({ current: '', new: '', confirm: '' });
    const [passError, setPassError] = useState('');
    const [isSubmittingPass, setIsSubmittingPass] = useState(false);

    // Logout confirmation modal
    const [logoutModalVisible, setLogoutModalVisible] = useState(false);

    // ---------- API ----------
    const fetchProfile = async () => {
        setIsLoading(true);
        try {
            const response = await axiosInstance.get(COMPANY_USER_ENDPOINTS.GET_COMPANY_USER_PROFILE);
            setProfileData(response.data);
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleChangePassword = async () => {
        setPassError('');
        if (!passData.current || !passData.new || !passData.confirm) {
            setPassError('All fields are required');
            return;
        }
        if (passData.new !== passData.confirm) {
            setPassError('New passwords do not match');
            return;
        }

        setIsSubmittingPass(true);
        try {
            const payload = { currentPassword: passData.current, newPassword: passData.new };
            const response = await axiosInstance.put(COMPANY_USER_ENDPOINTS.CHANGE_PASSWORD, payload);
            Alert.alert('Success', response.data.message || 'Password changed successfully');
            setModalVisible(false);
            setPassData({ current: '', new: '', confirm: '' });
        } catch (error) {
            const errMsg = error.response?.data?.message || 'Failed to update password';
            setPassError(errMsg);
        } finally {
            setIsSubmittingPass(false);
        }
    };

    // ---------- Lifecycle ----------
    useFocusEffect(
        React.useCallback(() => {
            fetchProfile();
        }, [])
    );

    useEffect(() => {
        dispatch(resetLogout());
        return () => {
            dispatch(resetLogout());
        };
    }, []);

    useEffect(() => {
        if (!isAuthenticated) {
            setLogoutModalVisible(false);
            navigation.reset({ index: 0, routes: [{ name: 'SignIn' }] });
        }
    }, [isAuthenticated]);

    // ---------- Handlers ----------
    const handleLogout = () => setLogoutModalVisible(true);

    const confirmLogout = () => dispatch(logoutRequest());

    // ---------- Helpers ----------
    const getAssociatedEntities = () => {
        if (!profileData?.associated_entities) return '-';
        if (Array.isArray(profileData.associated_entities)) {
            return profileData.associated_entities.map(e => e.entity_name).join(', ');
        }
        return '-';
    };

    // ---------- Sub-components ----------
    const DetailRow = ({ label, value, icon, isLast }) => (
        <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 14,
            borderBottomWidth: isLast ? 0 : 1,
            borderBottomColor: '#F0F0F0',
        }}>
            <View style={{
                height: 38, width: 38, borderRadius: 10,
                backgroundColor: '#F7F9FC',
                alignItems: 'center', justifyContent: 'center', marginRight: 15,
            }}>
                <FeatherIcon name={icon} size={18} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.6, marginBottom: 2 }}>{label}</Text>
                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{value || '-'}</Text>
            </View>
        </View>
    );

    const PasswordInput = ({ label, value, onChangeText, placeholder, isVisible, onToggle, error }) => (
        <CustomInput
            label={label}
            placeholder={placeholder}
            value={value}
            onChangeText={onChangeText}
            type="password"
            isVisible={isVisible}
            onToggle={onToggle}
            errorMessage={error ? 'Passwords do not match' : undefined}
        />
    );

    // ---------- Loading state ----------
    if (isLoading && !profileData) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#FAFAFA', justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </SafeAreaView>
        );
    }

    // ---------- Render ----------
    return (
        <View style={{ flex: 1, backgroundColor: '#FAFAFA' }}>
            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>

                    {/* Header Section */}
                    <View style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 20 }}>
                        <Text style={{ ...FONTS.h3, color: COLORS.title, marginBottom: 20 }}>My Profile</Text>

                        <LinearGradient
                            colors={[COLORS.primary, COLORS.secondary]}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                            style={styles.headerCard}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <View style={styles.avatarContainer}>
                                    {profileData?.profile_image ? (
                                        <Image source={{ uri: profileData.profile_image }} style={styles.avatarImage} />
                                    ) : (
                                        <UserAvatar size={50} style={styles.avatarImage} />
                                    )}
                                </View>
                                <View style={{ flex: 1, marginLeft: 15 }}>
                                    <Text style={{ ...FONTS.h5, color: COLORS.white, fontWeight: '700', marginBottom: 4 }}>
                                        {profileData?.name}
                                    </Text>
                                    <Text style={{ ...FONTS.font, color: 'rgba(255,255,255,0.85)', fontSize: 13 }}>
                                        {profileData?.email}
                                    </Text>
                                    <View style={{
                                        backgroundColor: 'rgba(255,255,255,0.2)',
                                        paddingHorizontal: 8, paddingVertical: 3,
                                        borderRadius: 4, alignSelf: 'flex-start', marginTop: 8,
                                    }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.white, fontWeight: '700' }}>
                                            {profileData?.role?.toUpperCase()}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        </LinearGradient>
                    </View>

                    {/* Profile Details */}
                    <View style={GlobalStyleSheet.container}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                            <Text style={{ ...FONTS.h6, color: COLORS.title }}>Personal Information</Text>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('EditProfile')}
                                activeOpacity={0.8}
                                style={styles.editButton}
                            >
                                <FeatherIcon name="edit-2" size={14} color={COLORS.primary} style={{ marginRight: 6 }} />
                                <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '700', fontSize: 13 }}>Edit</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.sectionCard}>
                            <DetailRow icon="user" label="Full Name" value={profileData?.name} />
                            <DetailRow icon="mail" label="Email Address" value={profileData?.email} />
                            <DetailRow icon="briefcase" label="Company" value={profileData?.Company?.name} />
                            <DetailRow icon="layers" label="Associated Entities" value={getAssociatedEntities()} />
                            <DetailRow icon="calendar" label="Joined Date" value={moment(profileData?.created_at).format('MMM DD, YYYY')} />
                            <DetailRow icon="clock" label="Last Updated" value={moment(profileData?.updated_at).format('MMM DD, YYYY')} isLast />
                        </View>
                    </View>

                    {/* Settings & Support */}
                    <View style={GlobalStyleSheet.container}>
                        <Text style={{ ...FONTS.h6, marginBottom: 15, color: COLORS.title, marginTop: 10 }}>Settings & Support</Text>

                        <View style={styles.sectionCard}>
                            <TouchableOpacity style={styles.actionRow} onPress={() => setModalVisible(true)}>
                                <View style={[styles.iconBox, { backgroundColor: '#FFEbeb' }]}>
                                    <FeatherIcon name="lock" size={20} color={COLORS.danger} />
                                </View>
                                <Text style={styles.actionText}>Change Password</Text>
                                <FeatherIcon name="chevron-right" size={20} color={COLORS.text} />
                            </TouchableOpacity>

                            <View style={styles.divider} />

                            <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate('FAQ')}>
                                <View style={[styles.iconBox, { backgroundColor: '#E8F5E9' }]}>
                                    <FeatherIcon name="help-circle" size={20} color={COLORS.success} />
                                </View>
                                <Text style={styles.actionText}>Help & Support</Text>
                                <FeatherIcon name="chevron-right" size={20} color={COLORS.text} />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.sectionCard, { marginTop: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 15 }]}
                            onPress={handleLogout}
                        >
                            <FeatherIcon name="log-out" size={20} color={COLORS.danger} style={{ marginRight: 10 }} />
                            <Text style={{ ...FONTS.font, color: COLORS.danger, fontWeight: '700', fontSize: 16 }}>Log Out</Text>
                        </TouchableOpacity>
                    </View>

                </ScrollView>
            </SafeAreaView>

            {/* ─── Change Password Modal ─── */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <Text style={{ ...FONTS.h4, color: COLORS.title }}>Change Password</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <FeatherIcon name="x" size={24} color={COLORS.text} />
                            </TouchableOpacity>
                        </View>

                        <PasswordInput
                            label="Current Password"
                            value={passData.current}
                            onChangeText={(text) => setPassData({ ...passData, current: text })}
                            placeholder="Enter current password"
                            isVisible={showPass.current}
                            onToggle={() => setShowPass({ ...showPass, current: !showPass.current })}
                        />
                        <PasswordInput
                            label="New Password"
                            value={passData.new}
                            onChangeText={(text) => setPassData({ ...passData, new: text })}
                            placeholder="Enter new password"
                            isVisible={showPass.new}
                            onToggle={() => setShowPass({ ...showPass, new: !showPass.new })}
                        />
                        <PasswordInput
                            label="Confirm New Password"
                            value={passData.confirm}
                            onChangeText={(text) => {
                                setPassData({ ...passData, confirm: text });
                                if (passError) setPassError('');
                            }}
                            placeholder="Confirm new password"
                            isVisible={showPass.confirm}
                            onToggle={() => setShowPass({ ...showPass, confirm: !showPass.confirm })}
                            error={passData.confirm && passData.new !== passData.confirm}
                        />

                        {passError ? <Text style={styles.errorText}>{passError}</Text> : null}

                        <TouchableOpacity
                            style={styles.saveButton}
                            onPress={handleChangePassword}
                            disabled={isSubmittingPass}
                        >
                            {isSubmittingPass ? (
                                <ActivityIndicator size="small" color={COLORS.white} />
                            ) : (
                                <Text style={{ ...FONTS.font, color: COLORS.white, fontWeight: '700' }}>Update Password</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* ─── Logout Confirmation — reusable ConfirmModal ─── */}
            <ConfirmModal
                visible={logoutModalVisible}
                status="danger"
                title="Logout Confirmation"
                message="Are you sure you want to log out? This will end your active session and require signing in again."
                confirmText="Log Out"
                cancelText="Cancel"
                isLoading={isLoggingOut}
                onConfirm={confirmLogout}
                onCancel={() => {
                    if (isLoggingOut) return;
                    setLogoutModalVisible(false);
                }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    headerCard: {
        borderRadius: 24,
        padding: 24,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 15,
        elevation: 8,
    },
    avatarContainer: {
        height: 54, width: 54, borderRadius: 27,
        backgroundColor: COLORS.white,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
    },
    avatarImage: {
        height: 50, width: 50, borderRadius: 25, resizeMode: 'cover',
    },
    sectionCard: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        paddingHorizontal: 20,
        paddingVertical: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F5F5F5',
    },
    editButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0F5FF',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
    },
    iconBox: {
        height: 40, width: 40, borderRadius: 12,
        alignItems: 'center', justifyContent: 'center', marginRight: 15,
    },
    actionText: {
        ...FONTS.font,
        color: COLORS.title,
        flex: 1,
        fontWeight: '600',
        fontSize: 15,
    },
    divider: {
        height: 1,
        backgroundColor: '#F0F0F0',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderRadius: 24,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
        width: '90%',
    },
    saveButton: {
        backgroundColor: COLORS.primary,
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 10,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    errorText: {
        ...FONTS.fontSm,
        color: COLORS.danger,
        marginTop: 15,
        textAlign: 'center',
        backgroundColor: '#FFF0F0',
        padding: 10,
        borderRadius: 8,
    },
});

export default Profile;