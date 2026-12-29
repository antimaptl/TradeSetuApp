import React from 'react';
import { StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { useNavigation } from '@react-navigation/native';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../constants/theme';

const TypedFeather = Feather as any;

export interface HeaderActionPillProps {
    /** Button text shown inside the pill (e.g. "All Parties") */
    label: string;
    /** Optional Feather icon name (default: "list") */
    icon?: string;
    /** Optional route name to navigate to on press */
    navigateTo?: string;
    /** Optional custom press handler (overrides navigateTo if provided) */
    onPress?: () => void;
    /** Optional extra container style */
    style?: ViewStyle;
}

/**
 * Reusable pill button for Header `rightActions`.
 * Usage:
 *   <HeaderActionPill label="All Parties" icon="users" navigateTo="AllParty" />
 */
const HeaderActionPill: React.FC<HeaderActionPillProps> = ({
    label,
    icon = 'list',
    navigateTo,
    onPress,
    style,
}) => {
    const navigation = useNavigation<any>();

    const handlePress = () => {
        if (onPress) {
            onPress();
        } else if (navigateTo) {
            navigation.navigate(navigateTo);
        }
    };

    return (
        <TouchableOpacity
            activeOpacity={0.78}
            onPress={handlePress}
            style={[styles.pill, style]}
        >
            {icon ? <TypedFeather name={icon} size={14} color={COLORS.primary} /> : null}
            <Text style={styles.label}>{label}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
        backgroundColor: COLORS.primaryLight,
        borderWidth: 1,
        borderColor: `${COLORS.primary}35`,
    },
    label: {
        ...FONTS.fontXs,
        color: COLORS.primary,
        fontWeight: '700',
    },
});

export default HeaderActionPill;
