import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { COLORS } from '../../constants/theme';

const FloatingButton = ({ onPress, icon = "plus", style }) => {
    return (
        <View style={[styles.container, style]}>
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={onPress}
                style={styles.button}
            >
                <View style={styles.iconContainer}>
                    <Feather name={icon} size={24} color={COLORS.primary} />
                </View>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        zIndex: 999,
    },
    button: {
        height: 70,
        width: 70,
        backgroundColor: COLORS.primary,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 10,
    },
    iconContainer: {
        height: 38,
        width: 38,
        backgroundColor: COLORS.white,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default FloatingButton;
