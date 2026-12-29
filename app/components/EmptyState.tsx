import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Easing,
    StyleProp,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../constants/theme';

const TypedFeather = Feather as any;

export interface EmptyStateProps {
    icon?: string;
    title: string;
    subtitle?: string;
    actionLabel?: string;
    actionIcon?: string;
    onActionPress?: () => void;
    onIconPress?: () => void;
    accentColor?: string;
    containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Reusable frameless empty / not-found state component with a tappable spinning
 * icon medallion, clean typography, subtle entrance animation, and optional action pill.
 */
const EmptyState: React.FC<EmptyStateProps> = ({
    icon = 'search',
    title,
    subtitle,
    actionLabel,
    actionIcon,
    onActionPress,
    onIconPress,
    accentColor = COLORS.primary,
    containerStyle,
}) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(12)).current;
    const spinAnim = useRef(new Animated.Value(0)).current;

    const handleIconPress = () => {
        if (!onIconPress) return;
        spinAnim.setValue(0);
        Animated.timing(spinAnim, {
            toValue: 1,
            duration: 420,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        }).start(() => {
            onIconPress();
        });
    };

    const spinRotate = spinAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 280,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.timing(translateY, {
                toValue: 0,
                duration: 280,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
        ]).start();
    }, [fadeAnim, translateY]);

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    opacity: fadeAnim,
                    transform: [{ translateY }],
                },
                containerStyle,
            ]}
        >
            {/* Layered Tappable Icon Medallion */}
            <TouchableOpacity
                activeOpacity={onIconPress ? 0.72 : 1}
                disabled={!onIconPress}
                onPress={handleIconPress}
                accessibilityLabel={onIconPress ? 'Reset search' : undefined}
                style={[styles.outerHalo, { backgroundColor: `${accentColor}12` }]}
            >
                <View style={[styles.accentDotTop, { backgroundColor: `${accentColor}40` }]} />
                <View style={[styles.accentDotBottom, { backgroundColor: `${accentColor}28` }]} />
                <Animated.View
                    style={[
                        styles.innerCircle,
                        {
                            borderColor: `${accentColor}28`,
                            transform: [{ rotate: spinRotate }],
                        },
                    ]}
                >
                    <TypedFeather name={icon} size={26} color={accentColor} />
                </Animated.View>
            </TouchableOpacity>

            {/* Title & Subtitle */}
            <Text style={styles.title}>{title}</Text>
            {Boolean(subtitle) && (
                <Text style={styles.subtitle}>{subtitle}</Text>
            )}

            {/* Optional Action Pill */}
            {Boolean(actionLabel) && Boolean(onActionPress) && (
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={onActionPress}
                    style={[
                        styles.actionButton,
                        {
                            backgroundColor: `${accentColor}14`,
                            borderColor: `${accentColor}45`,
                        },
                    ]}
                >
                    {Boolean(actionIcon) && (
                        <TypedFeather
                            name={actionIcon}
                            size={14}
                            color={accentColor}
                            style={styles.actionIcon}
                        />
                    )}
                    <Text style={[styles.actionText, { color: accentColor }]}>
                        {actionLabel}
                    </Text>
                </TouchableOpacity>
            )}
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 44,
        paddingHorizontal: 24,
    },
    outerHalo: {
        width: 90,
        height: 90,
        borderRadius: 45,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 18,
        position: 'relative',
    },
    innerCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: COLORS.white,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 2,
    },
    accentDotTop: {
        position: 'absolute',
        top: 10,
        right: 12,
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    accentDotBottom: {
        position: 'absolute',
        bottom: 12,
        left: 10,
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    title: {
        ...FONTS.h6,
        fontSize: 16.5,
        color: COLORS.title,
        textAlign: 'center',
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 13.5,
        lineHeight: 20,
        fontFamily: 'OpenSans-Regular',
        color: COLORS.label,
        textAlign: 'center',
        maxWidth: 270,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 18,
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 999,
        borderWidth: 1.2,
    },
    actionIcon: {
        marginRight: 6,
    },
    actionText: {
        fontSize: 13,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '600',
    },
});

export default EmptyState;
