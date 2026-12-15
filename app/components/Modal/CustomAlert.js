import React, { useRef, useEffect } from 'react';
import { Text, View, Modal, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../../constants/theme';

const CustomAlert = ({
  visible,
  title,
  message,
  type = 'info', // 'success', 'error', 'warning', 'confirm'
  onConfirm,
  onCancel,
  confirmText,
  cancelText = 'Cancel',
  // Backward compatibility / ResponseModal fallback props
  isSuccess,
  onClose,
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
  }, [visible, scaleAnim, opacityAnim]);

  const finalType = typeof isSuccess === 'boolean'
    ? (isSuccess ? 'success' : 'error')
    : type;

  const getTypeStyle = (alertType) => {
    switch (alertType) {
      case 'success':
        return {
          color: '#00BA88',
          bg: '#E0F5F1',
          border: 'rgba(0, 186, 136, 0.15)',
          icon: 'check-circle',
        };
      case 'error':
        return {
          color: '#EF4444',
          bg: '#FEE2E2',
          border: 'rgba(239, 68, 68, 0.15)',
          icon: 'x-circle',
        };
      case 'warning':
        return {
          color: '#FFB020',
          bg: '#FFF7E6',
          border: 'rgba(255, 176, 32, 0.15)',
          icon: 'alert-triangle',
        };
      case 'confirm':
        return {
          color: '#EF4444',
          bg: '#FEE2E2',
          border: 'rgba(239, 68, 68, 0.15)',
          icon: 'trash-2',
        };
      default:
        return {
          color: COLORS.primary,
          bg: COLORS.primaryLight,
          border: COLORS.primaryLight,
          icon: 'info',
        };
    }
  };

  const style = getTypeStyle(finalType);
  const isConfirm = finalType === 'confirm';
  const computedOnConfirm = onConfirm || onClose;

  return (
    <Modal
      animationType="none"
      transparent={true}
      visible={visible}
      onRequestClose={isConfirm ? onCancel : computedOnConfirm}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={isConfirm ? onCancel : computedOnConfirm}
        />
        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          {/* Centered Status Circle */}
          <View
            style={[
              styles.iconCircle,
              {
                backgroundColor: style.bg,
                borderColor: style.border,
              },
            ]}
          >
            <Feather name={style.icon} size={28} color={style.color} />
          </View>

          {/* Title */}
          {title && <Text style={styles.title}>{title}</Text>}

          {/* Message Content */}
          <Text style={styles.message}>{message}</Text>

          {/* Action buttons */}
          <View style={styles.buttonGroup}>
            {isConfirm ? (
              <>
                <TouchableOpacity
                  onPress={onCancel}
                  activeOpacity={0.8}
                  style={styles.cancelBtn}
                >
                  <Text style={styles.cancelText}>{cancelText}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={computedOnConfirm}
                  activeOpacity={0.8}
                  style={[styles.confirmBtn, { backgroundColor: style.color }]}
                >
                  <Text style={styles.confirmText}>{confirmText || 'Confirm'}</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                onPress={computedOnConfirm}
                activeOpacity={0.8}
                style={[styles.singleBtn, { backgroundColor: style.color }]}
              >
                <Text style={styles.singleBtnText}>{confirmText || 'OK'}</Text>
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  container: {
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
    alignItems: 'center',
  },
  iconCircle: {
    height: 60,
    width: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
  },
  title: {
    ...FONTS.h5,
    color: COLORS.title,
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    ...FONTS.font,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  buttonGroup: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: {
    ...FONTS.fontBold,
    color: COLORS.title,
    fontSize: 15,
  },
  confirmBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmText: {
    ...FONTS.fontBold,
    color: COLORS.white,
    fontSize: 15,
  },
  singleBtn: {
    width: '100%',
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  singleBtnText: {
    ...FONTS.fontBold,
    color: COLORS.white,
    fontSize: 15,
  },
});

export default CustomAlert;
