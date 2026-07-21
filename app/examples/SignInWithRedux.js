/**
 * Updated SignIn Screen with Redux Integration
 * 
 * This is an example of how to update your existing SignIn.js screen
 * Copy the relevant parts and integrate into your actual SignIn.js
 */

import React, { useState, useEffect } from 'react';
import { Image, ScrollView, Text, TextInput, TouchableOpacity, View, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { loginRequest, selectAuth, clearError } from '../../store';
import CustomButton from '../../components/CustomButton';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import FeatherIcon from "react-native-vector-icons/Feather";

const SignInWithRedux = ({ navigation }) => {
    // Local state for form inputs
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const [isFocused2, setIsFocused2] = useState(false);
    const [handlePassword, setHandlePassword] = useState(true);

    // Redux state and dispatch
    const dispatch = useDispatch();
    const { isLoading, error, isAuthenticated } = useSelector(selectAuth);

    // Navigate to home when authenticated
    useEffect(() => {
        if (isAuthenticated) {
            navigation.replace('DrawerNavigation');
        }
    }, [isAuthenticated, navigation]);

    // Clear error when component unmounts
    useEffect(() => {
        return () => {
            dispatch(clearError());
        };
    }, [dispatch]);

    // Show error as alert
    useEffect(() => {
        if (error) {
            Alert.alert('Login Error', error, [
                {
                    text: 'OK',
                    onPress: () => dispatch(clearError()),
                },
            ]);
        }
    }, [error, dispatch]);

    // Handle login
    const handleLogin = () => {
        if (!email || !password) {
            Alert.alert('Validation Error', 'Please enter email and password');
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Alert.alert('Validation Error', 'Please enter a valid email');
            return;
        }

        // Dispatch login action
        dispatch(loginRequest({ email, password }));
    };

    // Quick test login (for development)
    const handleTestLogin = () => {
        setEmail('hcladmin@hcl.com');
        setPassword('Rohit@123');
        dispatch(loginRequest({ 
            email: 'hcladmin@hcl.com', 
            password: 'Rohit@123' 
        }));
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                <View style={{ ...GlobalStyleSheet.container, flex: 1, backgroundColor: COLORS.white }}>
                    <View
                        style={{
                            alignItems: 'center',
                            paddingVertical: 30,
                        }}
                    >
                        <Image
                            style={{ height: 70, resizeMode: 'contain' }}
                            source={IMAGES.logo}
                        />
                    </View>

                    <View style={{ marginBottom: 20 }}>
                        <Text style={{ ...FONTS.h3 }}>Welcome back!</Text>
                        <Text style={{ ...FONTS.font }}>
                            Sign in to continue to TradeSetu
                        </Text>
                    </View>

                    {/* Email Input */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Email</Text>
                        <TextInput
                            style={[
                                GlobalStyleSheet.formControl,
                                isFocused && GlobalStyleSheet.activeInput
                            ]}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            placeholder='Enter your email'
                            placeholderTextColor={COLORS.label}
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            editable={!isLoading}
                        />
                    </View>

                    {/* Password Input */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Password</Text>
                        <View>
                            <TouchableOpacity
                                onPress={() => setHandlePassword(!handlePassword)}
                                disabled={isLoading}
                                style={{
                                    position: 'absolute',
                                    zIndex: 1,
                                    height: 50,
                                    width: 50,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    right: 0,
                                }}
                            >
                                {handlePassword ? (
                                    <FeatherIcon name='eye' color={COLORS.secondary} size={22} />
                                ) : (
                                    <FeatherIcon name='eye-off' color={COLORS.secondary} size={22} />
                                )}
                            </TouchableOpacity>
                            <TextInput
                                style={[
                                    GlobalStyleSheet.formControl,
                                    isFocused2 && GlobalStyleSheet.activeInput
                                ]}
                                onFocus={() => setIsFocused2(true)}
                                onBlur={() => setIsFocused2(false)}
                                secureTextEntry={handlePassword}
                                placeholder='Enter your password'
                                placeholderTextColor={COLORS.label}
                                value={password}
                                onChangeText={setPassword}
                                editable={!isLoading}
                            />
                        </View>
                    </View>

                    {/* Error Message */}
                    {error && (
                        <View style={{
                            backgroundColor: '#ffebee',
                            padding: 10,
                            borderRadius: 8,
                            marginBottom: 15,
                        }}>
                            <Text style={{ color: COLORS.danger, ...FONTS.font }}>
                                {error}
                            </Text>
                        </View>
                    )}

                    {/* Login Button */}
                    <CustomButton
                        onPress={handleLogin}
                        title={isLoading ? "Signing in..." : "Login"}
                        disabled={isLoading}
                    />

                    {/* Loading Indicator */}
                    {isLoading && (
                        <View style={{ alignItems: 'center', marginTop: 15 }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                        </View>
                    )}

                    {/* Test Login Button (Only for Development) */}
                    {__DEV__ && (
                        <TouchableOpacity
                            onPress={handleTestLogin}
                            disabled={isLoading}
                            style={{
                                marginTop: 15,
                                padding: 12,
                                backgroundColor: '#f0f0f0',
                                borderRadius: 8,
                                alignItems: 'center',
                            }}
                        >
                            <Text style={{ ...FONTS.font, color: COLORS.secondary }}>
                                Test Login (Dev Only)
                            </Text>
                        </TouchableOpacity>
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
                            onPress={() => navigation.navigate('SignUp')}
                            disabled={isLoading}
                        >
                            <Text style={{ ...FONTS.font, color: COLORS.primary }}>
                                Sign up
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default SignInWithRedux;

/**
 * KEY CHANGES FROM ORIGINAL:
 * 
 * 1. Added Redux imports:
 *    - useDispatch, useSelector from 'react-redux'
 *    - loginRequest, selectAuth, clearError from store
 * 
 * 2. Changed state management:
 *    - Added email and password state
 *    - Get isLoading, error, isAuthenticated from Redux
 * 
 * 3. Added useEffect hooks:
 *    - Navigate to home when authenticated
 *    - Clear errors on unmount
 *    - Show error alerts
 * 
 * 4. Updated handleLogin:
 *    - Validate inputs
 *    - Dispatch loginRequest action
 * 
 * 5. Added UI improvements:
 *    - Loading indicator
 *    - Error display
 *    - Disabled state during loading
 *    - Test login button for development
 * 
 * 6. Replace your CustomButton onPress:
 *    - FROM: () => props.navigation.navigate('DrawerNavigation')
 *    - TO: handleLogin
 */
