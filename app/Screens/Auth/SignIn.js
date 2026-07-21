import React, { useState, useEffect } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomButton from '../../components/CustomButton';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import FeatherIcon from "react-native-vector-icons/Feather";
import { useDispatch, useSelector } from 'react-redux';
import { loginRequest, clearLoginError } from '../../store/slices/auth/login';
import CustomInput from '../../components/Input/CustomInput';
import CustomAlert from '../../components/Modal/CustomAlert';

const SignIn = (props) => {
    const dispatch = useDispatch();
    const { isLoading, error } = useSelector((state) => state.login);
    const { isAuthenticated } = useSelector((state) => state.auth);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');

    // Navigate to home when authenticated
    useEffect(() => {
        if (isAuthenticated) {
            props.navigation.navigate('DrawerNavigation');
        }
    }, [isAuthenticated]);

    // Clear redux error on unmount so stale errors don't show on re-mount
    useEffect(() => {
        return () => {
            dispatch(clearLoginError());
        };
    }, []);

    // Derive alert visibility directly from Redux error — no local copy
    // This guarantees the displayed message is always the live API response
    const showAlert = Boolean(error);

    const handleAlertConfirm = () => {
        // Clearing the Redux error also collapses the modal (showAlert = false)
        dispatch(clearLoginError());
    };

    const validateEmail = (emailStr) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(emailStr);
    };

    const handleLogin = () => {
        let hasError = false;

        // Reset errors
        setEmailError('');
        setPasswordError('');

        // Basic validation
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
        }

        if (hasError) return;

        // Dispatch login action
        dispatch(loginRequest({ email: email.trim(), password }));
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : ''}
            >
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1 }}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={{ ...GlobalStyleSheet.container, flex: 1, backgroundColor: COLORS.white }}>
                        <View style={{ alignItems: 'center', paddingVertical: 30 }}>
                            <Image
                                style={{ height: 120, width: 250, resizeMode: 'contain' }}
                                source={IMAGES.tradesetuLogo}
                            />
                        </View>
                        <View style={{ marginBottom: 20 }}>
                            <Text style={{ ...FONTS.h3 }}>Welcome back!</Text>
                            <Text style={{ ...FONTS.font }}>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor </Text>
                        </View>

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

                        <View style={{ marginTop: 15 }}>
                            <CustomButton
                                onPress={handleLogin}
                                title={isLoading ? "Logging in..." : "Login"}
                                inputSize="lg"
                                disabled={isLoading}
                            />
                        </View>

                        {isLoading && (
                            <View style={{ marginTop: 10, alignItems: 'center' }}>
                                <ActivityIndicator size="large" color={COLORS.primary} />
                            </View>
                        )}

                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginTop: 15,
                            }}
                        >
                            <Text style={{ ...FONTS.font }}>Forgot password?</Text>
                            <TouchableOpacity
                                onPress={() => props.navigation.navigate('ResetPassword')}
                            >
                                <Text style={{ ...FONTS.fontLg, color: COLORS.primary }}>Reset here</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={{ marginTop: 20 }}>
                            <Text style={{ ...FONTS.font, color: COLORS.title, textAlign: 'center', marginBottom: 12 }}>Don’t have an account?</Text>
                            <CustomButton
                                onPress={() => props.navigation.navigate('SignUp')}
                                outline
                                title="Register now"
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <CustomAlert
                visible={showAlert}
                type="error"
                message={error || ''}
                onConfirm={handleAlertConfirm}
            />
        </SafeAreaView>
    );
};

export default SignIn;