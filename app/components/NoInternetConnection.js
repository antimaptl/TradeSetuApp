import React, { useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FeatherIcon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../constants/theme';
import { useNetwork } from '../context/NetworkContext';

const NoInternetConnection = () => {
    const { checkConnection, queueCount } = useNetwork();
    const [isChecking, setIsChecking] = useState(false);

    const handleRetry = async () => {
        setIsChecking(true);
        // Simulate a small delay for better UX feel
        await new Promise(resolve => setTimeout(resolve, 1000));
        await checkConnection();
        setIsChecking(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar backgroundColor={COLORS.white} barStyle="dark-content" />
            <View style={styles.content}>
                {/* Visual Icon with soft pulsing background effect */}
                <View style={styles.iconWrapper}>
                    <View style={styles.pulseBg} />
                    <View style={styles.iconCircle}>
                        <FeatherIcon name="wifi-off" size={48} color={COLORS.primary || '#8E24AA'} />
                    </View>
                </View>

                <Text style={styles.title}>No Internet Connection</Text>
                <Text style={styles.subtitle}>
                    {queueCount > 0
                        ? `Offline Mode — ${queueCount} action(s) queued. They will automatically sync when connection is restored.`
                        : 'Please check your internet settings or cellular data and try again.'}
                </Text>

                {/* Premium Button */}
                <TouchableOpacity
                    style={[styles.button, isChecking && styles.buttonDisabled]}
                    onPress={handleRetry}
                    disabled={isChecking}
                    activeOpacity={0.8}
                >
                    {isChecking ? (
                        <View style={styles.loaderContainer}>
                            <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 10 }} />
                            <Text style={styles.buttonText}>Checking Connection...</Text>
                        </View>
                    ) : (
                        <Text style={styles.buttonText}>Try Again</Text>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#FFFFFF',
        zIndex: 99999,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
        paddingHorizontal: 30,
        width: '100%',
    },
    iconWrapper: {
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 35,
    },
    iconCircle: {
        height: 110,
        width: 110,
        borderRadius: 55,
        backgroundColor: '#F3E5F5', // Light purple matching theme
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#8E24AA',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
    },
    pulseBg: {
        position: 'absolute',
        height: 130,
        width: 130,
        borderRadius: 65,
        backgroundColor: '#F3E5F5',
        opacity: 0.5,
    },
    title: {
        ...FONTS.h3,
        color: COLORS.title || '#212121',
        fontWeight: 'bold',
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        ...FONTS.font,
        color: COLORS.text || '#666666',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 40,
        paddingHorizontal: 20,
    },
    button: {
        backgroundColor: COLORS.primary || '#8E24AA',
        height: 52,
        borderRadius: 12,
        width: '80%',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 3,
        shadowColor: COLORS.primary || '#8E24AA',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 5,
    },
    buttonDisabled: {
        opacity: 0.8,
    },
    buttonText: {
        ...FONTS.fontLg,
        color: '#FFFFFF',
        fontWeight: '600',
    },
    loaderContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
});

export default NoInternetConnection;
