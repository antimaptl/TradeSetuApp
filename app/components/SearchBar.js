import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, SIZES } from '../constants/theme';

/**
 * Isolated cycling placeholder so term transitions never re-render the sibling TextInput.
 */
const AnimatedPlaceholder = React.memo(({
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

        let cancelled = false;
        const timer = setInterval(() => {
            Animated.parallel([
                Animated.timing(termTranslateY, {
                    toValue: -11,
                    duration: 210,
                    easing: Easing.in(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(termOpacity, {
                    toValue: 0,
                    duration: 180,
                    easing: Easing.in(Easing.quad),
                    useNativeDriver: true,
                }),
            ]).start(({ finished }) => {
                if (!finished || cancelled) return;
                setTermIndex((prev) => (prev + 1) % terms.length);
                termTranslateY.setValue(11);
                Animated.parallel([
                    Animated.timing(termTranslateY, {
                        toValue: 0,
                        duration: 250,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                    Animated.timing(termOpacity, {
                        toValue: 1,
                        duration: 250,
                        easing: Easing.out(Easing.quad),
                        useNativeDriver: true,
                    }),
                ]).start();
            });
        }, cycleInterval);

        return () => {
            cancelled = true;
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

/**
 * Reusable capsule search bar matching the TradeSetu theme & ModernFilterBar style.
 * Layout properties stay static on focus to prevent Android keyboard flicker/dismiss.
 */
const SearchBar = ({
    value = '',
    onChangeText,
    placeholder = 'Search...',
    animatedPrefix = 'Search by ',
    animatedTerms = [],
    animatedTermColor = '#4B5563',
    cycleInterval = 2200,
    onClear,
    containerStyle,
    inputStyle,
    accentColor = '#64748B',
    showClearButton = true,
    onFocus,
    onBlur,
    ...rest
}) => {
    const [isFocused, setIsFocused] = useState(false);

    const hasAnimatedTerms = Array.isArray(animatedTerms) && animatedTerms.length > 0;
    const showAnimatedPlaceholder = hasAnimatedTerms && value.length === 0;

    const handleClear = () => {
        if (onClear) {
            onClear();
        } else if (onChangeText) {
            onChangeText('');
        }
    };

    const handleFocus = (e) => {
        setIsFocused(true);
        if (onFocus) onFocus(e);
    };

    const handleBlur = (e) => {
        setIsFocused(false);
        if (onBlur) onBlur(e);
    };

    return (
        <View
            style={[
                styles.container,
                {
                    borderColor: isFocused ? '#D1D5DB' : '#E6E8EC',
                    backgroundColor: isFocused ? COLORS.white : '#F4F5F7',
                },
                containerStyle,
            ]}
        >
            <View style={styles.iconWrap}>
                <Feather
                    name="search"
                    size={17}
                    color={isFocused ? accentColor : '#8A8F98'}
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
                    selectionColor={accentColor}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    returnKeyType="search"
                    multiline={false}
                    numberOfLines={1}
                    underlineColorAndroid="transparent"
                    style={[styles.input, inputStyle]}
                    {...rest}
                />
            </View>

            {showClearButton && Boolean(value) && (
                <TouchableOpacity
                    onPress={handleClear}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={styles.clearButton}
                    accessibilityLabel="Clear search"
                >
                    <Feather name="x" size={13} color={COLORS.title} />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 999,
        borderWidth: 1.5,
        paddingLeft: 14,
        paddingRight: 10,
        height: 46,
    },
    iconWrap: {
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
    clearButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#E5E7EB',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 8,
    },
});

export default SearchBar;
