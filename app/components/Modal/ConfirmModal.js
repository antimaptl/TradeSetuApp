import React, { useRef, useEffect } from 'react';
import { Text, View, Modal, TouchableOpacity, Animated, ActivityIndicator } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../../constants/theme';

/**
 * Generic ConfirmModal component.
 *
 * Can be used for any confirmation action (status change, logout, delete, etc.)
 *
 * Props:
 *  visible        - bool: controls modal visibility
 *  status         - 'active' | 'inactive' | 'blocked' | 'danger' | 'warning' | 'default'
 *                   Controls the icon color and background. Use 'danger' for destructive actions like logout/delete.
 *  title          - string: modal heading (defaults to "Confirm Status Change")
 *  message        - string | ReactElement: body text (supports JSX for rich formatting)
 *  confirmText    - string: confirm button label (defaults to "Yes, Update")
 *  cancelText     - string: cancel button label (defaults to "Cancel")
 *  isLoading      - bool: shows a spinner inside the confirm button when true
 *  onConfirm      - function: called when user taps the confirm button
 *  onCancel       - function: called when user taps cancel or the backdrop
 *
 * Legacy props (backward compatible):
 *  transporterName - string: appended into the default message for status-change flows
 */
const ConfirmModal = ({
    visible,
    status,
    title,
    message,
    confirmText,
    cancelText = 'Cancel',
    isLoading = false,
    onConfirm,
    onCancel,
    // legacy
    transporterName,
}) => {
    const scaleAnim = useRef(new Animated.Value(0.3)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    friction: 8,
                    tension: 50,
                    useNativeDriver: true,
                }),
                Animated.timing(opacityAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            scaleAnim.setValue(0.3);
            opacityAnim.setValue(0);
        }
    }, [visible]);

    const getStatusStyle = () => {
        switch (status) {
            case 'active':
                return {
                    color: '#00BA88',
                    bg: '#E0F5F1',
                    border: 'rgba(0, 186, 136, 0.15)',
                    icon: 'check',
                };
            case 'inactive':
                return {
                    color: '#FFB020',
                    bg: '#FFF7E6',
                    border: 'rgba(255, 176, 32, 0.15)',
                    icon: 'alert-circle',
                };
            case 'blocked':
            case 'danger':
            case 'delete':
                return {
                    color: '#EF4444',
                    bg: '#FEE2E2',
                    border: 'rgba(239, 68, 68, 0.15)',
                    icon: status === 'danger' ? 'log-out' : (status === 'delete' ? 'trash-2' : 'slash'),
                };
            case 'warning':
                return {
                    color: '#FFB020',
                    bg: '#FFF7E6',
                    border: 'rgba(255, 176, 32, 0.15)',
                    icon: 'alert-triangle',
                };
            default:
                return {
                    color: COLORS.primary,
                    bg: COLORS.primaryLight,
                    border: COLORS.primaryLight,
                    icon: 'help-circle',
                };
        }
    };

    const style = getStatusStyle();

    // Build display values with fallbacks for legacy usage
    const displayTitle = title || 'Confirm Status Change';
    const displayConfirmText = confirmText || 'Yes, Update';
    const displayMessage = message || (
        transporterName
            ? (
                <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', lineHeight: 20 }}>
                    Are you sure you want to change the status of{' '}
                    <Text style={{ fontWeight: '700', color: COLORS.title }}>{transporterName}</Text>{' '}
                    to{' '}
                    <Text style={{ fontWeight: '700', color: style.color, textTransform: 'capitalize' }}>{status}</Text>?
                </Text>
            )
            : 'Are you sure you want to proceed?'
    );

    return (
        <Modal
            animationType="none"
            transparent={true}
            visible={visible}
            onRequestClose={isLoading ? undefined : onCancel}
        >
            <View style={{
                flex: 1,
                backgroundColor: 'rgba(0,0,0,0.5)',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 20,
            }}>
                {/* Backdrop tap to close */}
                <TouchableOpacity
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                    activeOpacity={1}
                    onPress={isLoading ? undefined : onCancel}
                />

                <Animated.View style={{
                    backgroundColor: COLORS.white,
                    borderRadius: 24,
                    paddingHorizontal: 20,
                    paddingVertical: 24,
                    width: '100%',
                    maxWidth: 340,
                    position: 'relative',
                    elevation: 5,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.25,
                    shadowRadius: 10,
                    transform: [{ scale: scaleAnim }],
                    opacity: opacityAnim,
                    alignItems: 'center',
                }}>
                    {/* Status icon circle */}
                    <View style={{
                        height: 60,
                        width: 60,
                        borderRadius: 30,
                        backgroundColor: style.bg,
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginBottom: 16,
                        borderWidth: 1,
                        borderColor: style.border,
                    }}>
                        <Feather name={style.icon} size={28} color={style.color} />
                    </View>

                    {/* Title */}
                    <Text style={{ ...FONTS.h5, color: COLORS.title, textAlign: 'center', marginBottom: 8 }}>
                        {displayTitle}
                    </Text>

                    {/* Message — string or JSX */}
                    {typeof displayMessage === 'string' ? (
                        <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginBottom: 24, lineHeight: 20 }}>
                            {displayMessage}
                        </Text>
                    ) : (
                        <View style={{ marginBottom: 24 }}>
                            {displayMessage}
                        </View>
                    )}

                    {/* Action buttons */}
                    <View style={{ flexDirection: 'row', width: '100%', gap: 12 }}>
                        <TouchableOpacity
                            onPress={onCancel}
                            disabled={isLoading}
                            activeOpacity={0.8}
                            style={{
                                flex: 1,
                                height: 48,
                                borderRadius: 14,
                                backgroundColor: '#F3F4F6',
                                justifyContent: 'center',
                                alignItems: 'center',
                                opacity: isLoading ? 0.5 : 1,
                            }}
                        >
                            <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 15 }}>
                                {cancelText}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={onConfirm}
                            disabled={isLoading}
                            activeOpacity={0.8}
                            style={{
                                flex: 1,
                                height: 48,
                                borderRadius: 14,
                                backgroundColor: style.color,
                                justifyContent: 'center',
                                alignItems: 'center',
                                opacity: isLoading ? 0.7 : 1,
                                shadowColor: style.color,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.25,
                                shadowRadius: 8,
                                elevation: 4,
                            }}
                        >
                            {isLoading ? (
                                <ActivityIndicator size="small" color={COLORS.white} />
                            ) : (
                                <Text style={{ ...FONTS.fontBold, color: COLORS.white, fontSize: 15 }}>
                                    {displayConfirmText}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};

export default ConfirmModal;
