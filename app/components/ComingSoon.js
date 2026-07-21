import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS } from '../constants/theme';
import FeatherIcon from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';

const ComingSoon = ({ featureName = "This Feature" }) => {
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Continuous subtle pulsing scale animation for the icon
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.08,
                    duration: 1500,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1500,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        ).start();

        // Continuous slow rotation for the compass/rocket glow
        Animated.loop(
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 12000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();
    }, [pulseAnim, rotateAnim]);

    const spin = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.contentContainer}>
                
                {/* Glowing Animated Icon Container */}
                <View style={styles.iconWrapper}>
                    <Animated.View style={[styles.glowCircle, { transform: [{ rotate: spin }] }]}>
                        <LinearGradient
                            colors={[COLORS.primaryLight, 'transparent', COLORS.primaryLight]}
                            style={StyleSheet.absoluteFill}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        />
                    </Animated.View>
                    <Animated.View style={[styles.mainIconCircle, { transform: [{ scale: pulseAnim }] }]}>
                        <LinearGradient
                            colors={[COLORS.primary, COLORS.secondary]}
                            style={styles.mainIconGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <FeatherIcon name="compass" size={40} color={COLORS.white} />
                        </LinearGradient>
                    </Animated.View>
                </View>

                {/* Text Content with premium typography */}
                <Text style={styles.titleText}>Coming Soon</Text>
                
                <View style={styles.divider} />
                
                <Text style={styles.subTitleText}>
                    We're building something amazing! <Text style={styles.featureHighlight}>{featureName}</Text> will be available in the next release.
                </Text>

                {/* Premium Card/Placeholder */}
                <View style={styles.premiumCard}>
                    <View style={styles.cardHeader}>
                        <View style={[styles.dot, { backgroundColor: COLORS.primary }]} />
                        <View style={[styles.dot, { backgroundColor: COLORS.secondary }]} />
                        <View style={[styles.dot, { backgroundColor: COLORS.success }]} />
                    </View>
                    <View style={styles.cardBody}>
                        <FeatherIcon name="cpu" size={24} color={COLORS.primary} style={styles.cardBodyIcon} />
                        <Text style={styles.cardText}>Enhancing User Experience</Text>
                        <Text style={styles.cardSubText}>Optimizing modules and interface assets...</Text>
                    </View>
                </View>

            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FCFCFD',
        justifyContent: 'center',
        alignItems: 'center',
    },
    contentContainer: {
        paddingHorizontal: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconWrapper: {
        position: 'relative',
        height: 140,
        width: 140,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 30,
    },
    glowCircle: {
        position: 'absolute',
        height: 130,
        width: 130,
        borderRadius: 65,
        borderWidth: 1,
        borderColor: COLORS.primaryLight,
        opacity: 0.8,
    },
    mainIconCircle: {
        height: 90,
        width: 90,
        borderRadius: 45,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 15,
        elevation: 8,
        overflow: 'hidden',
    },
    mainIconGradient: {
        height: '100%',
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    titleText: {
        ...FONTS.h4,
        color: COLORS.title,
        fontWeight: '800',
        letterSpacing: 0.5,
        textAlign: 'center',
    },
    divider: {
        width: 40,
        height: 4,
        backgroundColor: COLORS.primary,
        borderRadius: 2,
        marginVertical: 15,
    },
    subTitleText: {
        ...FONTS.font,
        color: COLORS.text,
        textAlign: 'center',
        lineHeight: 22,
        paddingHorizontal: 15,
        marginBottom: 30,
    },
    featureHighlight: {
        color: COLORS.secondary,
        fontWeight: '700',
    },
    premiumCard: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F0F0F2',
        width: '90%',
        paddingVertical: 18,
        paddingHorizontal: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
        alignItems: 'center',
    },
    cardHeader: {
        flexDirection: 'row',
        gap: 6,
        marginBottom: 12,
        width: '100%',
        justifyContent: 'flex-start',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    cardBody: {
        alignItems: 'center',
    },
    cardBodyIcon: {
        marginBottom: 8,
    },
    cardText: {
        ...FONTS.font,
        ...FONTS.fontBold,
        color: COLORS.title,
        marginBottom: 4,
    },
    cardSubText: {
        ...FONTS.fontXs,
        color: COLORS.text,
        opacity: 0.7,
        textAlign: 'center',
    },
});

export default ComingSoon;
