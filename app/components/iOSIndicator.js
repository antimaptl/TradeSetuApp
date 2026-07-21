import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, Easing } from 'react-native';
import { COLORS } from '../constants/theme';

const IOSIndicator = ({ size = 36, color = COLORS.primary, animating = true }) => {
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let animation;
    if (animating) {
      spinValue.setValue(0);
      animation = Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      animation.start();
    }
    return () => {
      if (animation) animation.stop();
    };
  }, [animating, spinValue]);

  if (!animating) return null;

  // Generate discrete step interpolation arrays (12 steps)
  const stepCount = 12;
  const inputRange = [];
  const outputRange = [];
  for (let i = 0; i < stepCount; i++) {
    const startProgress = i / stepCount;
    const endProgress = (i + 1) / stepCount - 0.0001;
    const deg = `${i * 30}deg`;

    inputRange.push(startProgress);
    outputRange.push(deg);

    inputRange.push(endProgress);
    outputRange.push(deg);
  }
  inputRange.push(1);
  outputRange.push('360deg');

  const rotate = spinValue.interpolate({
    inputRange,
    outputRange,
  });

  const spokeWidth = size * 0.075;
  const spokeHeight = size * 0.26;
  const spokeRadius = size * 0.35;
  const spokeBorderRadius = spokeWidth / 2;

  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <Animated.View
        style={{
          width: size,
          height: size,
          transform: [{ rotate }],
        }}
      >
        {Array.from({ length: 12 }).map((_, i) => {
          // Compute opacity gradient around the circle
          const opacity = 0.15 + 0.85 * (i / 11);
          return (
            <View
              key={i}
              style={[
                styles.spoke,
                {
                  width: spokeWidth,
                  height: spokeHeight,
                  borderRadius: spokeBorderRadius,
                  backgroundColor: color,
                  left: (size - spokeWidth) / 2,
                  top: (size - spokeHeight) / 2,
                  opacity,
                  transform: [
                    { rotate: `${i * 30}deg` },
                    { translateY: -spokeRadius },
                  ],
                },
              ]}
            />
          );
        })}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  spoke: {
    position: 'absolute',
  },
});

export default IOSIndicator;
