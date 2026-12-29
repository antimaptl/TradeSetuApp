import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Animated,
    BackHandler,
    Dimensions,
    Easing,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../../constants/theme';

const TypedFeather = Feather as any;
const SCREEN_HEIGHT = Dimensions.get('window').height;

export interface FilterOption {
    value: string;
    label: string;
}

export interface FilterSection {
    key: string;
    title: string;
    options: FilterOption[];
    selectedValue: string;
    onSelect: (value: string) => void;
    variant?: 'chips' | 'list';
}

export interface FilterBottomSheetProps {
    visible: boolean;
    onClose: () => void;
    title?: string;
    sections: FilterSection[];
    onReset?: () => void;
    hasActiveFilter?: boolean;
    accentColor?: string;
    resultCount?: number;
    resultLabel?: string;
    resultLabelPlural?: string;
}

/**
 * Reusable animated bottom-sheet filter panel using React Native Animated API.
 * Features smooth backdrop fade, slide-up/slide-down motion, and Android back button handling.
 */
const FilterBottomSheet: React.FC<FilterBottomSheetProps> = ({
    visible,
    onClose,
    title = 'Filter Entities',
    sections,
    onReset,
    hasActiveFilter = false,
    accentColor = COLORS.primary,
    resultCount,
    resultLabel = 'entity',
    resultLabelPlural = 'entities',
}) => {
    const [mounted, setMounted] = useState(visible);
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;

    const animateClose = useCallback(() => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: SCREEN_HEIGHT,
                duration: 240,
                easing: Easing.in(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.timing(backdropAnim, {
                toValue: 0,
                duration: 200,
                easing: Easing.in(Easing.quad),
                useNativeDriver: true,
            }),
        ]).start(() => {
            setMounted(false);
        });
    }, [slideAnim, backdropAnim]);

    useEffect(() => {
        if (visible) {
            setMounted(true);
            slideAnim.setValue(SCREEN_HEIGHT);
            backdropAnim.setValue(0);

            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 300,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 1,
                    duration: 240,
                    easing: Easing.out(Easing.quad),
                    useNativeDriver: true,
                }),
            ]).start();
        } else if (mounted) {
            animateClose();
        }
    }, [visible, mounted, slideAnim, backdropAnim, animateClose]);

    // Android hardware back button handling while sheet is open
    useEffect(() => {
        if (!visible) return;
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
            onClose();
            return true;
        });
        return () => subscription.remove();
    }, [visible, onClose]);

    if (!mounted) {
        return null;
    }

    return (
        <Modal
            visible={mounted}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <View style={styles.root}>
                <TouchableWithoutFeedback onPress={onClose}>
                    <Animated.View
                        style={[
                            styles.backdrop,
                            { opacity: backdropAnim },
                        ]}
                    />
                </TouchableWithoutFeedback>

                <Animated.View
                    style={[
                        styles.sheet,
                        { transform: [{ translateY: slideAnim }] },
                    ]}
                >
                    <View style={styles.handle} />

                    <View style={styles.header}>
                        <Text style={styles.title}>{title}</Text>
                        <TouchableOpacity
                            onPress={onClose}
                            activeOpacity={0.7}
                            style={styles.closeBtn}
                            accessibilityLabel="Close filter sheet"
                        >
                            <TypedFeather name="x" size={18} color={COLORS.title} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {sections.map((section) => (
                            <View key={section.key} style={styles.section}>
                                <Text style={styles.sectionTitle}>{section.title}</Text>

                                {section.variant === 'chips' ? (
                                    <View style={styles.chipsWrap}>
                                        {section.options.map((opt) => {
                                            const isSelected = section.selectedValue === opt.value;
                                            return (
                                                <TouchableOpacity
                                                    key={opt.value}
                                                    activeOpacity={0.78}
                                                    onPress={() => section.onSelect(opt.value)}
                                                    style={[
                                                        styles.chip,
                                                        isSelected && {
                                                            backgroundColor: COLORS.primaryLight,
                                                            borderColor: accentColor,
                                                        },
                                                    ]}
                                                >
                                                    <Text
                                                        style={[
                                                            styles.chipText,
                                                            isSelected && {
                                                                color: accentColor,
                                                                fontFamily: 'OpenSans-SemiBold',
                                                                fontWeight: '700',
                                                            },
                                                        ]}
                                                    >
                                                        {opt.label}
                                                    </Text>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                ) : (
                                    <View style={styles.listWrap}>
                                        {section.options.map((opt) => {
                                            const isSelected = section.selectedValue === opt.value;
                                            return (
                                                <TouchableOpacity
                                                    key={opt.value}
                                                    activeOpacity={0.78}
                                                    onPress={() => section.onSelect(opt.value)}
                                                    style={[
                                                        styles.optionRow,
                                                        isSelected && {
                                                            backgroundColor: COLORS.pinkLight,
                                                            borderColor: `${accentColor}45`,
                                                        },
                                                    ]}
                                                >
                                                    <Text
                                                        style={[
                                                            styles.optionLabel,
                                                            isSelected && {
                                                                color: accentColor,
                                                                fontFamily: 'OpenSans-SemiBold',
                                                                fontWeight: '700',
                                                            },
                                                        ]}
                                                    >
                                                        {opt.label}
                                                    </Text>
                                                    {isSelected ? (
                                                        <View
                                                            style={[
                                                                styles.checkCircle,
                                                                { backgroundColor: accentColor },
                                                            ]}
                                                        >
                                                            <TypedFeather name="check" size={12} color={COLORS.white} />
                                                        </View>
                                                    ) : (
                                                        <View style={styles.radioEmpty} />
                                                    )}
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                )}
                            </View>
                        ))}
                    </ScrollView>

                    <View style={styles.footer}>
                        {onReset && (
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={onReset}
                                disabled={!hasActiveFilter}
                                style={[
                                    styles.resetBtn,
                                    !hasActiveFilter && styles.resetBtnDisabled,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.resetBtnText,
                                        !hasActiveFilter && { color: COLORS.label },
                                    ]}
                                >
                                    Reset
                                </Text>
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity
                            activeOpacity={0.85}
                            onPress={onClose}
                            style={[styles.applyBtn, { backgroundColor: accentColor }]}
                        >
                            <Text style={styles.applyBtnText}>
                                {typeof resultCount === 'number'
                                    ? `Show ${resultCount} ${resultCount === 1 ? resultLabel : resultLabelPlural}`
                                    : 'Apply'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    root: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: COLORS.overlay,
    },
    sheet: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 18,
        paddingTop: 10,
        paddingBottom: 24,
        maxHeight: SCREEN_HEIGHT * 0.72,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.grayLight,
        alignSelf: 'center',
        marginBottom: 14,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    title: {
        ...FONTS.h6,
        color: COLORS.title,
        fontSize: 17,
    },
    closeBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: '#F4F5F7',
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollContent: {
        paddingBottom: 8,
    },
    section: {
        marginBottom: 18,
    },
    sectionTitle: {
        fontSize: 13,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 10,
        textTransform: 'uppercase',
        letterSpacing: 0.4,
    },
    chipsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 9,
        borderRadius: 999,
        backgroundColor: '#F4F5F7',
        borderWidth: 1.2,
        borderColor: '#E6E8EC',
    },
    chipText: {
        fontSize: 13,
        color: COLORS.title,
        fontFamily: 'OpenSans-Medium',
    },
    listWrap: {
        gap: 8,
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 13,
        paddingHorizontal: 14,
        borderRadius: 14,
        borderWidth: 1.2,
        borderColor: 'transparent',
        backgroundColor: '#F7F7F9',
    },
    optionLabel: {
        fontSize: 14,
        color: COLORS.title,
        fontFamily: 'OpenSans-Medium',
    },
    checkCircle: {
        width: 22,
        height: 22,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioEmpty: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: COLORS.grayLight,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderColorLight,
    },
    resetBtn: {
        flex: 0.38,
        height: 46,
        borderRadius: 14,
        borderWidth: 1.2,
        borderColor: COLORS.borderColor,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
    },
    resetBtnDisabled: {
        opacity: 0.55,
    },
    resetBtnText: {
        fontSize: 14,
        color: COLORS.title,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '600',
    },
    applyBtn: {
        flex: 1,
        height: 46,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    applyBtnText: {
        fontSize: 14,
        color: COLORS.white,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '700',
    },
});

export default FilterBottomSheet;
