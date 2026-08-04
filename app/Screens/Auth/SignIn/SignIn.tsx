import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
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
import { SignInUIProps } from './types';

const TypedCustomInput = CustomInput as any;
const TypedCustomButton = CustomButton as any;
const TypedCustomAlert = CustomAlert as any;

export const SignInUI: React.FC<SignInUIProps> = ({
    email,
    setEmail,
    password,
    setPassword,
    emailError,
    setEmailError,
    passwordError,
    setPasswordError,
    isLoading,
    showAlert,
    error,
    handleLogin,
    handleAlertConfirm,
    navigation,
}) => {
    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.container}>
                        <View style={styles.logoContainer}>
                            <Image
                                style={styles.logo}
                                source={IMAGES.tradesetuLogo}
                            />
                        </View>
                        <View style={styles.welcomeBlock}>
                            <Text style={{ ...FONTS.h3 }}>Welcome back!</Text>
                            <Text style={{ ...FONTS.font }}>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor </Text>
                        </View>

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

                        <View style={styles.buttonContainer}>
                            <TypedCustomButton
                                onPress={handleLogin}
                                title={isLoading ? "Logging in..." : "Login"}
                                inputSize="lg"
                                disabled={isLoading}
                            />
                        </View>

                        {isLoading && (
                            <View style={styles.loaderContainer}>
                                <ActivityIndicator size="large" color={COLORS.primary} />
                            </View>
                        )}

                        <View style={styles.resetPasswordRow}>
                            <Text style={{ ...FONTS.font }}>Forgot password?</Text>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('ResetPassword')}
                            >
                                <Text style={{ ...FONTS.fontLg, color: COLORS.primary }}>Reset here</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.registerContainer}>
                            <Text style={styles.registerPrompt}>Don’t have an account?</Text>
                            <TypedCustomButton
                                onPress={() => navigation.navigate('SignUp')}
                                outline
                                title="Register now"
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <TypedCustomAlert
                visible={showAlert}
                type="error"
                message={error || ''}
                onConfirm={handleAlertConfirm}
            />
        </SafeAreaView>
    );
};
