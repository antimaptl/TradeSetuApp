import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Controller } from 'react-hook-form';
import CustomButton from '../../../components/CustomButton';
import CustomInput from '../../../components/Input/CustomInput';
import CustomAlert from '../../../components/Modal/CustomAlert';
import { COLORS, FONTS, IMAGES } from '../../../constants/theme';
import FeatherIcon from "react-native-vector-icons/Feather";
import { styles } from './styles';

/**
 * SignInUI Presentational Component
 * Pure UI View component consuming React Hook Form Controllers
 */
export const SignInUI = ({
    control,
    errors,
    handleSubmit,
    isLoading,
    showAlert,
    error,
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
                        {/* Header Logo */}
                        <View style={styles.logoContainer}>
                            <Image
                                style={styles.logo}
                                source={IMAGES.tradesetuLogo}
                            />
                        </View>
                        <View style={styles.welcomeBlock}>
                            <Text style={{ ...FONTS.h3 }}>Welcome back!</Text>
                            <Text style={{ ...FONTS.font }}>Please sign in to continue accessing TradeSetu platform</Text>
                        </View>

                        {/* Email Address Field */}
                        <Controller
                            control={control}
                            name="email"
                            render={({ field: { onChange, value } }) => (
                                <CustomInput
                                    label="Email Address"
                                    placeholder="Type Email Here"
                                    value={value}
                                    inputSize="lg"
                                    onChangeText={onChange}
                                    errorMessage={errors?.email?.message}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    icon={<FeatherIcon name="mail" size={20} color={'#8E24AA'} />}
                                    iconBackgroundColor="#F3E5F5"
                                    disabled={isLoading}
                                />
                            )}
                        />

                        {/* Password Field */}
                        <Controller
                            control={control}
                            name="password"
                            render={({ field: { onChange, value } }) => (
                                <CustomInput
                                    label="Password"
                                    placeholder="Type Password Here"
                                    value={value}
                                    inputSize="lg"
                                    onChangeText={onChange}
                                    errorMessage={errors?.password?.message}
                                    type="password"
                                    icon={<FeatherIcon name="lock" size={20} color={'#8E24AA'} />}
                                    iconBackgroundColor="#F3E5F5"
                                    disabled={isLoading}
                                />
                            )}
                        />

                        {/* Action Buttons */}
                        <View style={styles.buttonContainer}>
                            <CustomButton
                                onPress={handleSubmit}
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

                        {/* Forgot Password */}
                        <View style={styles.resetPasswordRow}>
                            <Text style={{ ...FONTS.font }}>Forgot password?</Text>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('ResetPassword')}
                            >
                                <Text style={{ ...FONTS.fontLg, color: COLORS.primary }}>Reset here</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Register Option */}
                        <View style={styles.registerContainer}>
                            <Text style={styles.registerPrompt}>Don’t have an account?</Text>
                            <CustomButton
                                onPress={() => navigation.navigate('SignUp')}
                                outline
                                title="Register now"
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Error Notification Alert */}
            <CustomAlert
                visible={showAlert}
                type="error"
                message={error || ''}
                onConfirm={handleAlertConfirm}
            />
        </SafeAreaView>
    );
};

export default SignInUI;
