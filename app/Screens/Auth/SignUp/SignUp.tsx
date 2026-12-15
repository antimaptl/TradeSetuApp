import React from 'react';
import { Image, ScrollView, Text, View, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// @ts-ignore
import CustomButton from '../../../components/CustomButton';
import { COLORS, FONTS, IMAGES } from '../../../constants/theme';
// @ts-ignore
import FeatherIcon from "react-native-vector-icons/Feather";
// @ts-ignore
import CustomInput from '../../../components/Input/CustomInput';
// @ts-ignore
import CustomAlert from '../../../components/Modal/CustomAlert';
import { styles } from './styles';
import { SignUpUIProps } from './types';

const TypedCustomInput = CustomInput as any;
const TypedCustomButton = CustomButton as any;
const TypedCustomAlert = CustomAlert as any;

export const SignUpUI: React.FC<SignUpUIProps> = ({
    companyName,
    setCompanyName,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    companyNameError,
    setCompanyNameError,
    emailError,
    setEmailError,
    passwordError,
    setPasswordError,
    confirmPasswordError,
    setConfirmPasswordError,
    isLoading,
    showAlert,
    alertMessage,
    alertType,
    handleRegister,
    handleAlertConfirm,
    navigation,
}) => {
    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                    <View style={styles.container}>
                        <View style={styles.logoContainer}>
                            <Image
                                style={styles.logo}
                                source={IMAGES.tradesetuLogo}
                            />
                        </View>
                        <View style={styles.welcomeBlock}>
                            <Text style={{ ...FONTS.h3 }}>Create account Free</Text>
                            <Text style={{ ...FONTS.font }}>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor </Text>
                        </View>

                        {/* Company Name */}
                        <TypedCustomInput
                            label="Company Name"
                            placeholder="Type Company Name Here"
                            value={companyName}
                            inputSize="lg"
                            onChangeText={(text: string) => {
                                setCompanyName(text);
                                if (companyNameError) setCompanyNameError('');
                            }}
                            errorMessage={companyNameError}
                            icon={<FeatherIcon name="briefcase" size={20} color={'#8E24AA'} />}
                            iconBackgroundColor="#F3E5F5"
                            disabled={isLoading}
                        />

                        {/* Email Address */}
                        <TypedCustomInput
                            label="Email Address"
                            placeholder="Type Email Here"
                            value={email}
                            inputSize="lg"
                            onChangeText={(text: string) => {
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
                        <TypedCustomInput
                            label="Password"
                            placeholder="Type Password Here"
                            value={password}
                            inputSize="lg"
                            onChangeText={(text: string) => {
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
                        <TypedCustomInput
                            label="Confirm Password"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            inputSize="lg"
                            onChangeText={(text: string) => {
                                setConfirmPassword(text);
                                if (confirmPasswordError) setConfirmPasswordError('');
                            }}
                            errorMessage={confirmPasswordError}
                            type="password"
                            icon={<FeatherIcon name="lock" size={20} color={'#8E24AA'} />}
                            iconBackgroundColor="#F3E5F5"
                            disabled={isLoading}
                        />

                        <View style={styles.buttonContainer}>
                            <TypedCustomButton
                                onPress={handleRegister}
                                title={isLoading ? "Registering..." : "Register"}
                                disabled={isLoading}
                            />
                        </View>

                        {isLoading && (
                            <View style={styles.loaderContainer}>
                                <ActivityIndicator size="large" color={COLORS.primary} />
                            </View>
                        )}
                        <Text style={styles.termsText}>By tapping "Sign Up" you accept our terms and condition.</Text>

                        <View style={styles.footerContainer}>
                            <Text style={styles.footerPrompt}>Already have an account?</Text>
                            <TypedCustomButton
                                onPress={() => navigation.navigate('SignIn')}
                                outline
                                title="Continue with email"
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <TypedCustomAlert
                visible={showAlert}
                type={alertType}
                message={alertMessage}
                onConfirm={handleAlertConfirm}
            />
        </SafeAreaView>
    );
};
