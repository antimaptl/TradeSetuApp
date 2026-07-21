import React, { useEffect, useRef } from 'react';
import { Animated, ImageBackground, Text, View } from 'react-native';
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import { useSelector } from 'react-redux';
import DeviceInfo from 'react-native-device-info';

const Splash = (props) => {
    const { isAuthenticated } = useSelector((state) => state.auth);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.3)).current;
    const authRef = useRef(isAuthenticated);

    // Keep authRef in sync with real-time Redux auth state
    useEffect(() => {
        authRef.current = isAuthenticated;
    }, [isAuthenticated]);

    const appVersion = React.useMemo(() => {
        try {
            return DeviceInfo.getVersion();
        } catch (e) {
            return '1.0.0';
        }
    }, []);

    useEffect(() => {
        // 1. Smooth bounce & scale entry animation for the logo
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 1200,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 5,
                tension: 30,
                useNativeDriver: true,
            })
        ]).start();

        // 2. Fail-safe, cache-free redirect check after 2200ms
        const timer = setTimeout(() => {
            console.log(">>> [Splash Redirect Check] isAuthenticated is:", authRef.current);
            if (authRef.current) {
                props.navigation.replace('DrawerNavigation');
            } else {
                props.navigation.replace('Onboarding');
            }
        }, 2200);

        return () => clearTimeout(timer);
    }, []);

    return (
        <View style={{ flex: 1, backgroundColor: COLORS.white }}>
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <Animated.Image
                    style={{
                        height: 120,
                        width: 120,
                        resizeMode: 'contain',
                        borderRadius: 60,
                        overflow: 'hidden',
                        opacity: fadeAnim,
                        transform: [{ scale: scaleAnim }],
                    }}
                    source={IMAGES.logo}
                />
            </View>
            <View style={{ alignItems: 'center', paddingVertical: 25 }}>
                <Text style={{ ...FONTS.h5, color: COLORS.primary, fontWeight: '700' }}>TradeSetu</Text>
                <Text style={{ ...FONTS.font, marginBottom: 4 }}>B2B Trade Platform</Text>
                <Text style={{ ...FONTS.font, color: 'rgba(0,0,0,.4)' }}>v{appVersion}</Text>
            </View>
        </View>
    );
};

export default Splash;