import React, { useState } from 'react';
import {
    ActivityIndicator,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FeatherIcon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../constants/theme';
import { useNetwork } from '../context/NetworkContext';

const ServerUnavailable = () => {
    const {
        checkConnectivity,
        queueCount,
        retryInSeconds,
        serverStatusCode,
    } = useNetwork();
    const [isRetrying, setIsRetrying] = useState(false);

    const handleRetry = async () => {
        if (isRetrying) return;
        setIsRetrying(true);
        try {
            await checkConnectivity({ manual: true });
        } finally {
            setIsRetrying(false);
        }
    };

    const getDescription = () => {
        if (queueCount > 0) {
            return `We couldn't reach our server right now. ${queueCount} pending action(s) are safely saved and will sync automatically once the server is back.`;
        }
        if (serverStatusCode === 502 || serverStatusCode === 503 || serverStatusCode === 504) {
            return `Our server is temporarily down for maintenance or restarting (Code ${serverStatusCode}). Please try again in a moment.`;
        }
        return 'We are unable to connect to the TradeSetu server right now. It may be restarting or undergoing maintenance.';
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar backgroundColor={COLORS.white} barStyle="dark-content" />
            <View style={styles.content}>
                {/* Subtle status pill so user knows their internet is fine */}
                <View style={styles.statusPill}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusPillText}>Internet Connected · Server Unreachable</Text>
                </View>

                {/* Icon medallion */}
                <View style={styles.iconWrapper}>
                    <View style={styles.pulseBg} />
                    <View style={styles.iconCircle}>
                        <FeatherIcon name="cloud-off" size={44} color={COLORS.primary} />
                    </View>
                </View>

                <Text style={styles.title}>Server Unavailable</Text>
                <Text style={styles.subtitle}>{getDescription()}</Text>

                <TouchableOpacity
                    style={[styles.button, isRetrying && styles.buttonDisabled]}
                    onPress={handleRetry}
                    disabled={isRetrying}
                    activeOpacity={0.85}
                >
                    {isRetrying ? (
                        <View style={styles.loaderRow}>
                            <ActivityIndicator size="small" color={COLORS.white} style={{ marginRight: 10 }} />
                            <Text style={styles.buttonText}>Checking Server...</Text>
                        </View>
                    ) : (
                        <View style={styles.loaderRow}>
                            <FeatherIcon name="refresh-cw" size={16} color={COLORS.white} style={{ marginRight: 8 }} />
                            <Text style={styles.buttonText}>Retry Now</Text>
                        </View>
                    )}
                </TouchableOpacity>

                {retryInSeconds > 0 && !isRetrying && (
                    <Text style={styles.autoRetryText}>
                        Auto-checking again in {retryInSeconds}s...
                    </Text>
                )}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: COLORS.white,
        zIndex: 99999,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
        paddingHorizontal: 28,
        width: '100%',
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ECFDF5',
        borderWidth: 1,
        borderColor: '#A7F3D0',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 5,
        marginBottom: 28,
        gap: 6,
    },
    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 3.5,
        backgroundColor: COLORS.success,
    },
    statusPillText: {
        ...FONTS.fontXs,
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.greenText,
    },
    iconWrapper: {
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
    },
    pulseBg: {
        position: 'absolute',
        height: 128,
        width: 128,
        borderRadius: 64,
        backgroundColor: COLORS.primaryLight,
        opacity: 0.65,
    },
    iconCircle: {
        height: 104,
        width: 104,
        borderRadius: 52,
        backgroundColor: COLORS.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 3,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.14,
        shadowRadius: 8,
    },
    title: {
        ...FONTS.h3,
        color: COLORS.title,
        fontWeight: '700',
        marginBottom: 10,
        textAlign: 'center',
    },
    subtitle: {
        ...FONTS.font,
        color: COLORS.text,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 32,
        paddingHorizontal: 8,
    },
    button: {
        backgroundColor: COLORS.primary,
        height: 50,
        borderRadius: 12,
        width: '80%',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
    },
    buttonDisabled: {
        opacity: 0.72,
    },
    loaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        ...FONTS.font,
        color: COLORS.white,
        fontWeight: '700',
    },
    autoRetryText: {
        ...FONTS.fontXs,
        color: COLORS.label,
        marginTop: 14,
    },
});

export default ServerUnavailable;
