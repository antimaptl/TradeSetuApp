import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Animated,
    Easing,
    Keyboard,
    Platform,
    StyleProp,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, SIZES } from '../../constants/theme';

const TypedFeather = Feather as any;

interface AnimatedPlaceholderProps {
    prefix: string;
    terms: string[];
    termColor: string;
    cycleInterval: number;
    paused: boolean;
}

/**
 * Isolated cycling placeholder so term transitions never re-render the sibling TextInput.
 */
const AnimatedPlaceholder: React.FC<AnimatedPlaceholderProps> = React.memo(({
    prefix,
    terms,
    termColor,
    cycleInterval,
    paused,
}) => {
    const [termIndex, setTermIndex] = useState(0);
    const termTranslateY = useRef(new Animated.Value(0)).current;
    const termOpacity = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (termIndex >= terms.length) {
            setTermIndex(0);
        }
    }, [terms.length, termIndex]);

    useEffect(() => {
        if (paused || terms.length <= 1) {
            termTranslateY.stopAnimation();
            termOpacity.stopAnimation();
            termTranslateY.setValue(0);
            termOpacity.setValue(1);
            return;
        }

        let isCancelled = false;

        const timer = setInterval(() => {
            Animated.parallel([
                Animated.timing(termTranslateY, {
                    toValue: -12,
                    duration: 220,
                    easing: Easing.in(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(termOpacity, {
                    toValue: 0,
                    duration: 190,
                    easing: Easing.in(Easing.quad),
                    useNativeDriver: true,
                }),
            ]).start(({ finished }) => {
                if (!finished || isCancelled) return;

                setTermIndex((prev) => (prev + 1) % terms.length);
                termTranslateY.setValue(12);

                Animated.parallel([
                    Animated.timing(termTranslateY, {
                        toValue: 0,
                        duration: 260,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                    Animated.timing(termOpacity, {
                        toValue: 1,
                        duration: 260,
                        easing: Easing.out(Easing.quad),
                        useNativeDriver: true,
                    }),
                ]).start();
            });
        }, cycleInterval);

        return () => {
            isCancelled = true;
            clearInterval(timer);
            termTranslateY.stopAnimation();
            termOpacity.stopAnimation();
        };
    }, [paused, terms.length, cycleInterval, termTranslateY, termOpacity]);

    const activeTerm = terms[termIndex] || '';

    return (
        <View pointerEvents="none" style={styles.animatedPlaceholderRow}>
            <View style={styles.placeholderPrefixWrap}>
                <Text style={styles.placeholderPrefix} numberOfLines={1}>
                    {prefix.trimEnd()}
                </Text>
            </View>
            <View style={styles.placeholderTermClip}>
                <Animated.Text
                    numberOfLines={1}
                    style={[
                        styles.placeholderTerm,
                        {
                            color: termColor,
                            opacity: termOpacity,
                            transform: [{ translateY: termTranslateY }],
                        },
                    ]}
                >
                    '{activeTerm}'
                </Animated.Text>
            </View>
        </View>
    );
});

export interface AnimatedSearchFilterBarProps extends Omit<TextInputProps, 'style' | 'value' | 'onChangeText'> {
    value: string;
    onChangeText: (text: string) => void;
    onClear?: () => void;
    placeholder?: string;
    animatedPrefix?: string;
    animatedTerms?: string[];
    animatedTermColor?: string;
    cycleInterval?: number;
    showFilterButton?: boolean;
    isFilterOpen?: boolean;
    hasActiveFilter?: boolean;
    activeFilterCount?: number;
    onFilterPress?: () => void;
    accentColor?: string;
    focusColor?: string;
    containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Reusable full-width rounded search bar with:
 * - Isolated looping placeholder animation (pauses on focus so typing never flickers)
 * - Static TextInput wrapper layout (prevents Android Fabric keyboard drop/blink)
 * - Smooth native-driver focus border overlay, clear icon, and filter icon rotation
 */
const AnimatedSearchFilterBar: React.FC<AnimatedSearchFilterBarProps> = ({
    value,
    onChangeText,
    onClear,
    placeholder = 'Search entity...',
    animatedPrefix = 'Search for ',
    animatedTerms = [],
    animatedTermColor = '#4B5563',
    cycleInterval = 2200,
    showFilterButton = true,
    isFilterOpen = false,
    hasActiveFilter = false,
    activeFilterCount = 0,
    onFilterPress,
    accentColor = COLORS.primary,
    focusColor = '#D1D5DB',
    containerStyle,
    onFocus,
    onBlur,
    ...rest
}) => {
    const [isFocused, setIsFocused] = useState(false);

    const hasAnimatedTerms = animatedTerms.length > 0;
    const showAnimatedPlaceholder = hasAnimatedTerms && value.length === 0;

    // Native-driver only animations (zero JS-thread relayout around TextInput)
    const focusRingOpacity = useRef(new Animated.Value(0)).current;
    const clearAnim = useRef(new Animated.Value(value ? 1 : 0)).current;
    const filterRotateAnim = useRef(new Animated.Value(isFilterOpen ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(focusRingOpacity, {
            toValue: isFocused ? 1 : 0,
            duration: 180,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        }).start();
    }, [isFocused, focusRingOpacity]);

    useEffect(() => {
        Animated.timing(clearAnim, {
            toValue: value.length > 0 ? 1 : 0,
            duration: 180,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
        }).start();
    }, [value.length, clearAnim]);

    useEffect(() => {
        Animated.timing(filterRotateAnim, {
            toValue: isFilterOpen ? 1 : 0,
            duration: 240,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        }).start();
    }, [isFilterOpen, filterRotateAnim]);

    const handleClear = useCallback(() => {
        if (onClear) {
            onClear();
        } else {
            onChangeText('');
        }
    }, [onClear, onChangeText]);

    const handleFilterTap = useCallback(() => {
        Keyboard.dismiss();
        if (onFilterPress) {
            onFilterPress();
        }
    }, [onFilterPress]);

    const filterRotate = filterRotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '180deg'],
    });

    const clearScale = clearAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.6, 1],
    });

    return (
        <View style={[styles.row, containerStyle]}>
            {/* Static layout wrapper so Android EditText never blurs/flickers */}
            <View
                style={[
                    styles.searchContainer,
                    {
                        backgroundColor: isFocused ? COLORS.white : '#F4F5F7',
                    },
                ]}
            >
                {/* Sibling native-driver focus border overlay */}
                <Animated.View
                    pointerEvents="none"
                    style={[
                        styles.focusBorderOverlay,
                        {
                            borderColor: focusColor,
                            opacity: focusRingOpacity,
                        },
                    ]}
                />

                <View style={styles.leftIconWrap}>
                    <TypedFeather
                        name="search"
                        size={18}
                        color={isFocused ? '#64748B' : '#8A8F98'}
                    />
                </View>

                <View style={styles.inputWrapper}>
                    {showAnimatedPlaceholder && (
                        <AnimatedPlaceholder
                            prefix={animatedPrefix}
                            terms={animatedTerms}
                            termColor={animatedTermColor}
                            cycleInterval={cycleInterval}
                            paused={isFocused}
                        />
                    )}

                    <TextInput
                        value={value}
                        onChangeText={onChangeText}
                        placeholder={hasAnimatedTerms ? '' : placeholder}
                        placeholderTextColor="#8A8F98"
                        selectionColor="#64748B"
                        returnKeyType="search"
                        autoCapitalize="none"
                        autoCorrect={false}
                        underlineColorAndroid="transparent"
                        accessibilityLabel={placeholder}
                        onFocus={(e) => {
                            setIsFocused(true);
                            if (onFocus) onFocus(e);
                        }}
                        onBlur={(e) => {
                            setIsFocused(false);
                            if (onBlur) onBlur(e);
                        }}
                        style={styles.input}
                        {...rest}
                    />
                </View>

                <Animated.View
                    pointerEvents={value.length > 0 ? 'auto' : 'none'}
                    style={[
                        styles.clearWrap,
                        {
                            opacity: clearAnim,
                            transform: [{ scale: clearScale }],
                        },
                    ]}
                >
                    <TouchableOpacity
                        onPress={handleClear}
                        activeOpacity={0.7}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        style={styles.clearButton}
                        accessibilityLabel="Clear search"
                    >
                        <TypedFeather name="x" size={13} color={COLORS.title} />
                    </TouchableOpacity>
                </Animated.View>
            </View>

            {/* Independent Circular Filter Button */}
            {showFilterButton && (
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleFilterTap}
                    accessibilityLabel="Open filters"
                    style={[
                        styles.filterButton,
                        (isFilterOpen || hasActiveFilter) && {
                            backgroundColor: isFilterOpen ? accentColor : COLORS.primaryLight,
                            borderColor: accentColor,
                        },
                    ]}
                >
                    <Animated.View style={{ transform: [{ rotate: filterRotate }] }}>
                        <TypedFeather
                            name="sliders"
                            size={18}
                            color={
                                isFilterOpen
                                    ? COLORS.white
                                    : hasActiveFilter
                                        ? accentColor
                                        : COLORS.title
                            }
                        />
                    </Animated.View>

                    {hasActiveFilter && !isFilterOpen && (
                        <View
                            style={[
                                styles.activeBadge,
                                { backgroundColor: accentColor },
                            ]}
                        >
                            {activeFilterCount > 0 && (
                                <Text style={styles.activeBadgeText}>{activeFilterCount}</Text>
                            )}
                        </View>
                    )}
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        gap: 10,
    },
    searchContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        height: 48,
        borderRadius: 999,
        borderWidth: 1.5,
        borderColor: '#E6E8EC',
        paddingLeft: 14,
        paddingRight: 10,
        position: 'relative',
    },
    focusBorderOverlay: {
        position: 'absolute',
        top: -1.5,
        bottom: -1.5,
        left: -1.5,
        right: -1.5,
        borderRadius: 999,
        borderWidth: 1.5,
    },
    leftIconWrap: {
        width: 22,
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    inputWrapper: {
        flex: 1,
        height: '100%',
        justifyContent: 'center',
        position: 'relative',
    },
    animatedPlaceholderRow: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        flexDirection: 'row',
        alignItems: 'center',
    },
    placeholderPrefixWrap: {
        height: 24,
        justifyContent: 'center',
    },
    placeholderPrefix: {
        fontSize: SIZES.fontSm,
        lineHeight: 20,
        fontFamily: 'OpenSans-Regular',
        fontWeight: '400',
        color: '#9CA3AF',
        padding: 0,
        margin: 0,
        includeFontPadding: false,
        textAlignVertical: 'center',
    },
    placeholderTermClip: {
        flex: 1,
        height: 24,
        marginLeft: 5,
        overflow: 'hidden',
        justifyContent: 'center',
    },
    placeholderTerm: {
        fontSize: SIZES.fontSm,
        lineHeight: 20,
        fontFamily: 'OpenSans-Regular',
        fontWeight: '400',
        padding: 0,
        margin: 0,
        includeFontPadding: false,
        textAlignVertical: 'center',
    },
    input: {
        flex: 1,
        height: '100%',
        fontSize: SIZES.fontSm,
        fontFamily: 'OpenSans-Regular',
        color: COLORS.title,
        paddingVertical: 0,
        paddingHorizontal: 0,
        margin: 0,
        includeFontPadding: false,
        textAlignVertical: 'center',
        ...(Platform.OS === 'ios' ? { paddingTop: 1 } : null),
    },
    clearWrap: {
        marginLeft: 6,
    },
    clearButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#E5E7EB',
        alignItems: 'center',
        justifyContent: 'center',
    },
    filterButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#F4F5F7',
        borderWidth: 1.5,
        borderColor: '#E6E8EC',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    activeBadge: {
        position: 'absolute',
        top: -2,
        right: -2,
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 4,
        borderWidth: 1.5,
        borderColor: COLORS.white,
    },
    activeBadgeText: {
        color: COLORS.white,
        fontSize: 10,
        fontWeight: '700',
        fontFamily: 'OpenSans-SemiBold',
        includeFontPadding: false,
    },
});

export default AnimatedSearchFilterBar;
