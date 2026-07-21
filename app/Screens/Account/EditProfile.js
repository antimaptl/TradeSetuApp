import React, { useState, useEffect } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import FeatherIcon from 'react-native-vector-icons/Feather';
import CustomButton from '../../components/CustomButton';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import Header from '../../layout/Header';
import axiosInstance from '../../services/api/axiosInstance';
import { COMPANY_USER_ENDPOINTS } from '../../constants/apiEndpoints';
import { useNavigation } from '@react-navigation/native';
import UserAvatar from '../../components/UserAvatar';
import CustomAlert from '../../components/Modal/CustomAlert';
import CustomInput from '../../components/Input/CustomInput';
import ConfirmModal from '../../components/Modal/ConfirmModal';

const EditProfile = (props) => {
    const navigation = useNavigation();
    const [isFocused, setisFocused] = useState(false);
    const [isFocused2, setisFocused2] = useState(false);
    const [isFocused3, setisFocused3] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);

    // Form State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [responseMessage, setResponseMessage] = useState('');
    const [apiSuccess, setApiSuccess] = useState(false);
    const [showResponseModal, setShowResponseModal] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setIsLoading(true);
        try {
            const response = await axiosInstance.get(COMPANY_USER_ENDPOINTS.GET_COMPANY_USER_PROFILE);
            if (response.data) {
                setName(response.data.name || '');
                setEmail(response.data.email || '');
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
            Alert.alert('Error', 'Failed to load profile details');
        } finally {
            setIsLoading(false);
        }
    };

    const updateProfile = async () => {
        setIsSubmitting(true);
        try {
            const payload = {
                name: name,
                email: email
            };
            const response = await axiosInstance.put(COMPANY_USER_ENDPOINTS.GET_COMPANY_USER_PROFILE, payload);
            // Show success modal
            setResponseMessage('Profile updated successfully');
            setApiSuccess(true);
            setShowResponseModal(true);
        } catch (error) {
            console.error('Update Profile Error:', error);
            const msg = error.response?.data?.message || 'Failed to update profile';
            setApiSuccess(false);
            setResponseMessage(msg);
            setShowResponseModal(true);
        } finally {
            setIsSubmitting(false);
        }
    };
    const handleUpdateProfile = () => {
        if (!name.trim() || !email.trim()) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setShowConfirmModal(true);
    };

    // InputField component removed; using CustomInput for inputs

    if (isLoading) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Manage Profile'}
            />
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : ""}
            >
                <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
                    <View style={GlobalStyleSheet.container}>
                        {/* Profile Image Card with Gradient */}
                        <LinearGradient
                            colors={['#FFF0F5', '#E6E6FA']}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                            style={styles.gradientHeaderCard}
                        >
                            <View style={{ alignItems: 'center' }}>
                                <View style={styles.avatarContainer}>
                                    <UserAvatar
                                        size={70}
                                        style={styles.avatar}
                                    />
                                    {/* <TouchableOpacity style={styles.editIconBtn}>
                                        <Octicons name="pencil" size={14} color={COLORS.white} />
                                    </TouchableOpacity> */}
                                </View>
                                <Text style={{ ...FONTS.h5, color: COLORS.title, fontWeight: '700', marginTop: 10 }}>{name}</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.text, opacity: 0.8 }}>Change Profile Picture</Text>
                            </View>
                        </LinearGradient>

                        {/* Form Fields */}
                        <View style={{ marginTop: 20 }}>
                            <CustomInput
                                icon={<FeatherIcon name="user" size={20} color={COLORS.secondary} />}
                                iconBackgroundColor="#F3E5F5"
                                placeholder="Full Name"
                                value={name}
                                inputSize="lg"
                                onChangeText={setName}
                            />
                            <CustomInput
                                icon={<FeatherIcon name="mail" size={20} color={COLORS.warning} />}
                                iconBackgroundColor="#fbefdbff"
                                placeholder="Email"
                                inputSize="lg"
                                value={email}
                                onChangeText={setEmail}
                                isFocused={isFocused3}
                                setIsFocused={setisFocused3}
                                keyboardType="email-address"
                            />
                        </View>

                        <View style={{ marginTop: 10 }}>
                            <CustomButton
                                title={isSubmitting ? 'Updating...' : 'Save Details'}
                                onPress={handleUpdateProfile}
                                disabled={isSubmitting}
                                isLoading={isSubmitting}
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <ConfirmModal
                visible={showConfirmModal}
                status="active"
                transporterName="your profile"
                onCancel={() => setShowConfirmModal(false)}
                onConfirm={() => {
                    setShowConfirmModal(false);
                    updateProfile();
                }}
            />
            <CustomAlert
                visible={showResponseModal}
                isSuccess={apiSuccess}
                message={responseMessage}
                onClose={() => {
                    setShowResponseModal(false);
                    if (apiSuccess) {
                        navigation.goBack();
                    }
                }}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    gradientHeaderCard: {
        borderRadius: 20,
        padding: 25,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 8,
        borderWidth: 1,
        borderColor: '#FFFFFF',
        marginBottom: 10,
    },
    avatarContainer: {
        borderRadius: 50,
        borderWidth: 4,
        borderColor: COLORS.white,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 5,
        position: 'relative',
    },
    avatar: {
        height: 70,
        width: 70,
        borderRadius: 35,
    },
    editIconBtn: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: COLORS.primary,
        borderRadius: 20,
        height: 32,
        width: 32,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: COLORS.white,
    },
});

export default EditProfile;