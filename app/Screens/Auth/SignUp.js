import React, { useState, useEffect } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomButton from '../../components/CustomButton';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import FeatherIcon from "react-native-vector-icons/Feather";
import { useDispatch, useSelector } from 'react-redux';
import { registerRequest, clearRegisterError, resetRegister } from '../../store/slices/auth/register/registerSlice';
import CustomInput from '../../components/Input/CustomInput';
import CustomAlert from '../../components/Modal/CustomAlert';

const SignUp = (props) => {
    const dispatch = useDispatch();
    const { isLoading, error, user } = useSelector((state) => state.register);

    const [companyName, setCompanyName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [companyNameError, setCompanyNameError] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [confirmPasswordError, setConfirmPasswordError] = useState('');

    // Custom Alert State
    const [showAlert, setShowAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('info');

    // Clear register state on unmount/mount
    useEffect(() => {
        dispatch(resetRegister());
        return () => {
            dispatch(clearRegisterError());
        };
    }, []);

    // Show CustomAlert on registration success
    useEffect(() => {
        if (user) {
            setAlertType('success');
            setAlertMessage('Registration Successful! 🎉🚀\nYour account has been created. Please login to continue.');
            setShowAlert(true);
        }
    }, [user]);

    // Show CustomAlert on API error
    useEffect(() => {
        if (error) {
            setAlertType('error');
            setAlertMessage(error);
            setShowAlert(true);
        }
    }, [error]);

    const handleAlertConfirm = () => {
        setShowAlert(false);
        if (alertType === 'success') {
            dispatch(resetRegister());
            props.navigation.navigate('SignIn');
        } else {
            dispatch(clearRegisterError());
        }
    };

    const validateEmail = (emailStr) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(emailStr);
    };

    const handleRegister = () => {
        let hasError = false;

        // Reset errors
        setCompanyNameError('');
        setEmailError('');
        setPasswordError('');
        setConfirmPasswordError('');

        // Basic validation
        if (!companyName.trim()) {
            setCompanyNameError('Please enter your company name');
            hasError = true;
        }
        if (!email.trim()) {
            setEmailError('Please enter your email address');
            hasError = true;
        } else if (!validateEmail(email.trim())) {
            setEmailError('Please enter a valid email address');
            hasError = true;
        }
        if (!password.trim()) {
            setPasswordError('Please enter your password');
            hasError = true;
        } else if (password.length < 6) {
            setPasswordError('Password must be at least 6 characters');
            hasError = true;
        }
        if (password !== confirmPassword) {
            setConfirmPasswordError('Passwords do not match');
            hasError = true;
        }

        if (hasError) return;

        // Dispatch register action
        dispatch(registerRequest({
            company_name: companyName.trim(),
            email: email.trim(),
            password
        }));
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : ''}
            >
                <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
                    <View style={{ ...GlobalStyleSheet.container, flex: 1, backgroundColor: COLORS.white }}>
                        <View style={{ alignItems: 'center', paddingVertical: 30 }}>
                            <Image
                                style={{ height: 120, width: 250, resizeMode: 'contain' }}
                                source={IMAGES.tradesetuLogo}
                            />
                        </View>
                        <View style={{ marginBottom: 20 }}>
                            <Text style={{ ...FONTS.h3 }}>Create account Free</Text>
                            <Text style={{ ...FONTS.font }}>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor </Text>
                        </View>

                        {/* Company Name */}
                        <CustomInput
                            label="Company Name"
                            placeholder="Type Company Name Here"
                            value={companyName}
                            inputSize="lg"
                            onChangeText={(text) => {
                                setCompanyName(text);
                                if (companyNameError) setCompanyNameError('');
                            }}
                            errorMessage={companyNameError}
                            icon={<FeatherIcon name="briefcase" size={20} color={'#8E24AA'} />}
                            iconBackgroundColor="#F3E5F5"
                            disabled={isLoading}

                        />

                        {/* Email Address */}
                        <CustomInput
                            label="Email Address"
                            placeholder="Type Email Here"
                            value={email}
                            inputSize="lg"
                            onChangeText={(text) => {
                                setEmail(text);
                                if (emailError) setEmailError('');
                            }}
                            errorMessage={emailError}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            icon={<FeatherIcon name="mail" size={20} color={'#8E24AA'} />}
                            iconBackgroundColor="#F3E5F5"
                            disabled={isLoading}
                        />

                        {/* Password */}
                        <CustomInput
                            label="Password"
                            placeholder="Type Password Here"
                            value={password}
                            inputSize="lg"
                            onChangeText={(text) => {
                                setPassword(text);
                                if (passwordError) setPasswordError('');
                            }}
                            errorMessage={passwordError}
                            type="password"
                            icon={<FeatherIcon name="lock" size={20} color={'#8E24AA'} />}
                            iconBackgroundColor="#F3E5F5"
                            disabled={isLoading}
                        />

                        {/* Confirm Password */}
                        <CustomInput
                            label="Confirm Password"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            inputSize="lg"
                            onChangeText={(text) => {
                                setConfirmPassword(text);
                                if (confirmPasswordError) setConfirmPasswordError('');
                            }}
                            errorMessage={confirmPasswordError}
                            type="password"
                            icon={<FeatherIcon name="lock" size={20} color={'#8E24AA'} />}
                            iconBackgroundColor="#F3E5F5"
                            disabled={isLoading}
                        />

                        <View style={{ marginTop: 15 }}>
                            <CustomButton
                                onPress={handleRegister}
                                title={isLoading ? "Registering..." : "Register"}
                                disabled={isLoading}
                            />
                        </View>

                        {isLoading && (
                            <View style={{ marginTop: 10, alignItems: 'center' }}>
                                <ActivityIndicator size="large" color={COLORS.primary} />
                            </View>
                        )}
                        <Text style={{ ...FONTS.font, marginTop: 15 }}>By tapping "Sign Up" you accept our terms and condition.</Text>

                        <View style={{ marginTop: 20 }}>
                            <Text style={{ ...FONTS.font, color: COLORS.title, textAlign: 'center', marginBottom: 12 }}>Already have an account?</Text>
                            <CustomButton
                                onPress={() => props.navigation.navigate('SignIn')}
                                outline
                                title="Continue with email"
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <CustomAlert
                visible={showAlert}
                type={alertType}
                message={alertMessage}
                onConfirm={handleAlertConfirm}
            />
        </SafeAreaView>
    );
};

export default SignUp;