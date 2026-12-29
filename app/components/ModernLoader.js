import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Modal,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { GlobalStyleSheet } from '../constants/StyleSheet';

/**
 * Modern animated loader component supporting inline card and modal overlay modes,
 * plus optional live verification step badges.
 */
const ModernLoader = ({
  visible = true,
  title = 'Loading...',
  subtitle = 'Please wait a moment',
  iconName = 'layers',
  overlay = false,
  checks = [],
}) => {
  const spinAnim = useRef(new Animated.Value(0)).current;
  const reverseSpinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const dot1Anim = useRef(new Animated.Value(0.35)).current;
  const dot2Anim = useRef(new Animated.Value(0.35)).current;
  const dot3Anim = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    if (!visible) return;

    const spinLoop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1100,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    const reverseLoop = Animated.loop(
      Animated.timing(reverseSpinAnim, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.14,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    const createDotPulse = (anim, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 380,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.35,
            duration: 380,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.delay(Math.max(0, 420 - delay)),
        ]),
      );

    const dot1Loop = createDotPulse(dot1Anim, 0);
    const dot2Loop = createDotPulse(dot2Anim, 180);
    const dot3Loop = createDotPulse(dot3Anim, 360);

    spinLoop.start();
    reverseLoop.start();
    pulseLoop.start();
    dot1Loop.start();
    dot2Loop.start();
    dot3Loop.start();

    return () => {
      spinLoop.stop();
      reverseLoop.stop();
      pulseLoop.stop();
      dot1Loop.stop();
      dot2Loop.stop();
      dot3Loop.stop();
    };
  }, [
    visible,
    spinAnim,
    reverseSpinAnim,
    pulseAnim,
    dot1Anim,
    dot2Anim,
    dot3Anim,
  ]);

  if (!visible) return null;

  const rotate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const reverseRotate = reverseSpinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });

  const content = (
    <View style={[styles.container, overlay && styles.overlayContainer]}>
      <View style={[styles.card, GlobalStyleSheet.shadow]}>
        {/* Animated Concentric Loader */}
        <View style={styles.spinnerStage}>
          <Animated.View
            style={[
              styles.pulseHalo,
              { transform: [{ scale: pulseAnim }] },
            ]}
          />

          <Animated.View
            style={[
              styles.outerRing,
              { transform: [{ rotate }] },
            ]}
          />

          <Animated.View
            style={[
              styles.innerRing,
              { transform: [{ rotate: reverseRotate }] },
            ]}
          />

          <View style={styles.centerBadge}>
            <Feather name={iconName} size={22} color={COLORS.primary} />
          </View>
        </View>

        {/* Title & Subtitle */}
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

        {/* Animated Progress Dots */}
        <View style={styles.dotsRow}>
          <Animated.View
            style={[
              styles.dot,
              { backgroundColor: COLORS.primary, opacity: dot1Anim },
            ]}
          />
          <Animated.View
            style={[
              styles.dot,
              { backgroundColor: COLORS.cyan, opacity: dot2Anim },
            ]}
          />
          <Animated.View
            style={[
              styles.dot,
              { backgroundColor: COLORS.secondary, opacity: dot3Anim },
            ]}
          />
        </View>

        {/* Optional Live Check Pills */}
        {Array.isArray(checks) && checks.length > 0 && (
          <View style={styles.checksContainer}>
            {checks.map((item, idx) => (
              <View
                key={`${item.label}-${idx}`}
                style={[
                  styles.checkPill,
                  item.done ? styles.checkPillDone : styles.checkPillPending,
                ]}
              >
                <Feather
                  name={item.done ? 'check-circle' : 'clock'}
                  size={13}
                  color={item.done ? COLORS.success : COLORS.primary}
                />
                <Text
                  style={[
                    styles.checkLabel,
                    { color: item.done ? COLORS.greenText : COLORS.grayTextDark },
                  ]}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  if (overlay) {
    return (
      <Modal
        transparent
        animationType="fade"
        visible={visible}
        statusBarTranslucent
      >
        {content}
      </Modal>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#FAFAFA',
  },
  overlayContainer: {
    backgroundColor: COLORS.overlayDark,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderColorLight,
  },
  spinnerStage: {
    width: 84,
    height: 84,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  pulseHalo: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primaryLight,
    opacity: 0.7,
  },
  outerRing: {
    position: 'absolute',
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3.5,
    borderColor: 'transparent',
    borderTopColor: COLORS.primary,
    borderRightColor: COLORS.primary,
  },
  innerRing: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2.5,
    borderColor: 'transparent',
    borderBottomColor: COLORS.cyan,
    borderLeftColor: COLORS.secondary,
  },
  centerBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: COLORS.shadowLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
  },
  title: {
    ...FONTS.h5,
    color: COLORS.title,
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    ...FONTS.fontSm,
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 19,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    gap: 8,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  checksContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 18,
    gap: 8,
  },
  checkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: SIZES.radius_sm,
    borderWidth: 1,
    gap: 5,
  },
  checkPillDone: {
    backgroundColor: COLORS.greenAlertBg,
    borderColor: COLORS.greenBorder,
  },
  checkPillPending: {
    backgroundColor: COLORS.pinkLight,
    borderColor: COLORS.primaryAlpha,
  },
  checkLabel: {
    ...FONTS.fontXs,
    fontWeight: '600',
  },
});

export default ModernLoader;
