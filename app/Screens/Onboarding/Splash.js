import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Text, View } from 'react-native';
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import { useSelector } from 'react-redux';
import DeviceInfo from 'react-native-device-info';
import { useNetwork } from '../../context/NetworkContext';

const Splash = (props) => {
    const { isAuthenticated } = useSelector((state) => state.auth);
    const { status } = useNetwork();

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.3)).current;
    const hasRedirectedRef = useRef(false);
    const [minTimeElapsed, setMinTimeElapsed] = useState(false);

    const appVersion = React.useMemo(() => {
        try {
            return DeviceInfo.getVersion();
        } catch {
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

        // 2. Minimum splash display timer
        const timer = setTimeout(() => {
            setMinTimeElapsed(true);
        }, 2200);

        return () => clearTimeout(timer);
    }, [fadeAnim, scaleAnim]);

    // 3. Only enter the app once both internet AND backend server are confirmed online.
    // If no_internet or server_down, stay on Splash under the blocking overlay until recovered.
    useEffect(() => {
        if (!minTimeElapsed || status !== 'online' || hasRedirectedRef.current) {
            return;
        }
        hasRedirectedRef.current = true;
        console.log('>>> [Splash Redirect Check] status:', status, 'isAuthenticated:', isAuthenticated);
        if (isAuthenticated) {
            props.navigation.replace('DrawerNavigation');
        } else {
            props.navigation.replace('Onboarding');
        }
    }, [minTimeElapsed, status, isAuthenticated, props.navigation]);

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
                {minTimeElapsed && status === 'checking' && (
                    <View style={{ marginTop: 22, flexDirection: 'row', alignItems: 'center' }}>
                        <ActivityIndicator size="small" color={COLORS.primary} style={{ marginRight: 8 }} />
                        <Text style={{ ...FONTS.fontSm, color: COLORS.label }}>Connecting to server...</Text>
                    </View>
                )}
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