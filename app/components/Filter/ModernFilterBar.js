import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Animated,
    Easing,
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../../constants/theme';
import SearchBar from '../SearchBar';

/**
 * Reusable modern filter bar — frameless underline tabs + capsule action toolbar.
 * Works cleanly across list screens with optional tabs, dropdown, search, refresh & reset.
 */
const ModernFilterBar = ({
    tabs = [],
    activeTab,
    onTabChange,
    scrollableTabs = false,
    dropdownOptions = [],
    dropdownValue,
    onDropdownChange,
    dropdownPlaceholder = 'All Types',
    dropdownTitle = 'Select Filter',
    onRefresh,
    isRefreshing = false,
    showSearch = false,
    searchValue = '',
    onSearchChange,
    searchPlaceholder = 'Search...',
    searchAnimatedPrefix = 'Search by ',
    searchAnimatedTerms = [],
    accentColor = COLORS.primary,
    resultCount,
    resultLabel = 'item',
    resultLabelPlural = 'items',
    onReset,
    containerStyle,
}) => {
    const [modalVisible, setModalVisible] = useState(false);
    const spinAnim = useRef(new Animated.Value(0)).current;
    const spinLoopRef = useRef(null);

    const hasTabs = Array.isArray(tabs) && tabs.length > 0;
    const hasDropdown = Array.isArray(dropdownOptions) && dropdownOptions.length > 0;
    const shouldScrollTabs = scrollableTabs || tabs.length > 4;

    const firstTabValue = useMemo(() => {
        if (!hasTabs) return undefined;
        const first = tabs[0];
        return typeof first === 'object' ? (first.value ?? first.key ?? first.label) : first;
    }, [hasTabs, tabs]);

    const firstDropdownValue = useMemo(() => {
        if (!hasDropdown) return undefined;
        const first = dropdownOptions[0];
        return typeof first === 'object' ? (first.value ?? first.label) : first;
    }, [hasDropdown, dropdownOptions]);

    const isDropdownFiltered = useMemo(() => {
        if (!hasDropdown || dropdownValue === undefined || dropdownValue === null) return false;
        return dropdownValue !== '' && dropdownValue !== 'all' && dropdownValue !== firstDropdownValue;
    }, [hasDropdown, dropdownValue, firstDropdownValue]);

    const hasActiveFilter = useMemo(() => {
        const tabFiltered = hasTabs && activeTab !== undefined && activeTab !== 'all' && activeTab !== firstTabValue;
        const searchFiltered = showSearch && !!searchValue?.trim();
        return Boolean(tabFiltered || isDropdownFiltered || searchFiltered);
    }, [hasTabs, activeTab, firstTabValue, isDropdownFiltered, showSearch, searchValue]);

    const selectedDropdownLabel = useMemo(() => {
        if (!hasDropdown) return dropdownPlaceholder;
        const match = dropdownOptions.find((opt) => {
            const optVal = typeof opt === 'object' ? opt.value : opt;
            return optVal === dropdownValue;
        });
        if (!match) return dropdownPlaceholder;
        return typeof match === 'object' ? match.label : match;
    }, [hasDropdown, dropdownOptions, dropdownValue, dropdownPlaceholder]);

    useEffect(() => {
        if (isRefreshing) {
            spinAnim.setValue(0);
            spinLoopRef.current = Animated.loop(
                Animated.timing(spinAnim, {
                    toValue: 1,
                    duration: 850,
                    easing: Easing.linear,
                    useNativeDriver: true,
                }),
            );
            spinLoopRef.current.start();
        } else {
            if (spinLoopRef.current) {
                spinLoopRef.current.stop();
                spinLoopRef.current = null;
            }
            spinAnim.setValue(0);
        }

        return () => {
            if (spinLoopRef.current) {
                spinLoopRef.current.stop();
                spinLoopRef.current = null;
            }
        };
    }, [isRefreshing, spinAnim]);

    const rotateInterpolate = spinAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    const renderTabItem = (tab, index, isScrollable) => {
        const tabValue = typeof tab === 'object' ? (tab.value ?? tab.key ?? tab.label) : tab;
        const tabLabel = typeof tab === 'object' ? (tab.label ?? tab.name ?? String(tabValue)) : String(tab);
        const tabIcon = typeof tab === 'object' ? tab.icon : undefined;
        const tabCount = typeof tab === 'object' ? tab.count : undefined;
        const isActive = activeTab === tabValue;

        return (
            <TouchableOpacity
                key={`${tabValue}-${index}`}
                activeOpacity={0.7}
                onPress={() => onTabChange && onTabChange(tabValue)}
                style={[
                    styles.tabItem,
                    isScrollable ? styles.tabItemScrollable : styles.tabItemEqual,
                ]}
            >
                <View style={styles.tabLabelRow}>
                    {!!tabIcon && (
                        <Feather
                            name={tabIcon}
                            size={14}
                            color={isActive ? accentColor : COLORS.label}
                        />
                    )}
                    <Text
                        numberOfLines={1}
                        style={[
                            styles.tabText,
                            isActive
                                ? { color: accentColor, fontFamily: 'OpenSans-SemiBold', fontWeight: '700' }
                                : styles.tabTextInactive,
                        ]}
                    >
                        {tabLabel}
                    </Text>
                    {typeof tabCount === 'number' && (
                        <Text
                            style={[
                                styles.tabCount,
                                isActive ? { color: accentColor } : styles.tabCountInactive,
                            ]}
                        >
                            {tabCount}
                        </Text>
                    )}
                </View>

                <View
                    style={[
                        styles.activeUnderline,
                        isActive && { backgroundColor: accentColor },
                    ]}
                />
            </TouchableOpacity>
        );
    };

    const handleDropdownSelect = (option) => {
        const val = typeof option === 'object' ? option.value : option;
        if (onDropdownChange) {
            onDropdownChange(val);
        }
        setModalVisible(false);
    };

    const isDropdownActive = modalVisible || isDropdownFiltered;
    const showToolbarRow = hasDropdown || !!onRefresh || typeof resultCount === 'number' || (hasActiveFilter && !!onReset);

    return (
        <View style={[styles.wrapper, containerStyle]}>
            {/* Optional Search Input */}
            {showSearch && (
                <SearchBar
                    value={searchValue}
                    onChangeText={onSearchChange}
                    placeholder={searchPlaceholder}
                    animatedPrefix={searchAnimatedPrefix}
                    animatedTerms={searchAnimatedTerms}
                    containerStyle={styles.searchSpacing}
                />
            )}

            {/* Sleek Underline Tabs */}
            {hasTabs && (
                <View style={styles.tabsWrapper}>
                    {shouldScrollTabs ? (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.tabsScrollContent}
                        >
                            {tabs.map((tab, index) => renderTabItem(tab, index, true))}
                        </ScrollView>
                    ) : (
                        <View style={styles.tabsRow}>
                            {tabs.map((tab, index) => renderTabItem(tab, index, false))}
                        </View>
                    )}
                </View>
            )}

            {/* Compact Single-Row Capsule Toolbar */}
            {showToolbarRow && (
                <View style={styles.toolbarRow}>
                    <View style={styles.toolbarLeft}>
                        {hasDropdown && (
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => setModalVisible(true)}
                                style={[
                                    styles.dropdownCapsule,
                                    isDropdownActive && {
                                        backgroundColor: COLORS.primaryLight,
                                        borderColor: accentColor,
                                    },
                                ]}
                            >
                                <Feather
                                    name="sliders"
                                    size={13}
                                    color={isDropdownActive ? accentColor : COLORS.text}
                                    style={styles.dropdownIcon}
                                />
                                <Text
                                    numberOfLines={1}
                                    style={[
                                        styles.dropdownText,
                                        isDropdownActive && {
                                            color: accentColor,
                                            fontFamily: 'OpenSans-SemiBold',
                                            fontWeight: '600',
                                        },
                                    ]}
                                >
                                    {selectedDropdownLabel}
                                </Text>
                                <Feather
                                    name={modalVisible ? 'chevron-up' : 'chevron-down'}
                                    size={15}
                                    color={isDropdownActive ? accentColor : COLORS.text}
                                    style={styles.dropdownChevron}
                                />
                            </TouchableOpacity>
                        )}

                        {hasActiveFilter && onReset && (
                            <TouchableOpacity
                                activeOpacity={0.75}
                                onPress={onReset}
                                style={[
                                    styles.resetPill,
                                    { borderColor: `${accentColor}40` },
                                ]}
                            >
                                <Feather name="x" size={12} color={accentColor} />
                                <Text style={[styles.resetPillText, { color: accentColor }]}>Clear</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <View style={styles.toolbarRight}>
                        {typeof resultCount === 'number' && (
                            <Text style={styles.resultText} numberOfLines={1}>
                                <Text style={styles.resultCount}>{resultCount}</Text>{' '}
                                {resultCount === 1 ? resultLabel : resultLabelPlural}
                            </Text>
                        )}

                        {onRefresh && (
                            <TouchableOpacity
                                activeOpacity={0.75}
                                onPress={onRefresh}
                                disabled={isRefreshing}
                                style={[
                                    styles.refreshCircle,
                                    isRefreshing && {
                                        backgroundColor: COLORS.primaryLight,
                                        borderColor: accentColor,
                                    },
                                ]}
                                accessibilityLabel="Refresh list"
                            >
                                <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
                                    <Feather
                                        name="rotate-cw"
                                        size={15}
                                        color={isRefreshing ? accentColor : COLORS.title}
                                    />
                                </Animated.View>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            )}

            {/* Bottom Sheet Dropdown Modal */}
            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.modalSheet}>
                                <View style={styles.sheetHandle} />
                                <View style={styles.modalHeader}>
                                    <Text style={styles.modalTitle}>{dropdownTitle}</Text>
                                    <TouchableOpacity
                                        onPress={() => setModalVisible(false)}
                                        style={styles.modalCloseBtn}
                                    >
                                        <Feather name="x" size={18} color={COLORS.title} />
                                    </TouchableOpacity>
                                </View>

                                <FlatList
                                    data={dropdownOptions}
                                    keyExtractor={(item, index) => {
                                        const val = typeof item === 'object' ? item.value : item;
                                        return `${val}-${index}`;
                                    }}
                                    showsVerticalScrollIndicator={false}
                                    contentContainerStyle={styles.optionsList}
                                    renderItem={({ item }) => {
                                        const optValue = typeof item === 'object' ? item.value : item;
                                        const optLabel = typeof item === 'object' ? item.label : item;
                                        const isSelected = optValue === dropdownValue;

                                        return (
                                            <TouchableOpacity
                                                activeOpacity={0.75}
                                                onPress={() => handleDropdownSelect(item)}
                                                style={[
                                                    styles.optionRow,
                                                    isSelected && {
                                                        backgroundColor: COLORS.pinkLight,
                                                        borderColor: `${accentColor}40`,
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
                                                    {optLabel}
                                                </Text>
                                                {isSelected ? (
                                                    <View style={[styles.checkCircle, { backgroundColor: accentColor }]}>
                                                        <Feather name="check" size={12} color={COLORS.white} />
                                                    </View>
                                                ) : (
                                                    <View style={styles.radioEmpty} />
                                                )}
                                            </TouchableOpacity>
                                        );
                                    }}
                                />
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        marginBottom: 14,
    },
    searchSpacing: {
        marginBottom: 10,
    },
    tabsWrapper: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColorLight,
    },
    tabsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    tabsScrollContent: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 8,
    },
    tabItem: {
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 6,
    },
    tabItemEqual: {
        flex: 1,
    },
    tabItemScrollable: {
        paddingHorizontal: 16,
    },
    tabLabelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 10,
        gap: 5,
    },
    tabText: {
        fontSize: 13.5,
        fontFamily: 'OpenSans-Medium',
        letterSpacing: 0.15,
    },
    tabTextInactive: {
        color: COLORS.label,
    },
    tabCount: {
        fontSize: 11,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '600',
    },
    tabCountInactive: {
        color: COLORS.label,
        opacity: 0.75,
    },
    activeUnderline: {
        height: 2.5,
        width: '72%',
        borderTopLeftRadius: 3,
        borderTopRightRadius: 3,
        backgroundColor: 'transparent',
    },
    toolbarRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 12,
        gap: 8,
    },
    toolbarLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 8,
    },
    toolbarRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    dropdownCapsule: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F4F4F6',
        borderRadius: 999,
        borderWidth: 1.2,
        borderColor: '#E5E7EB',
        paddingHorizontal: 13,
        height: 36,
        maxWidth: 190,
    },
    dropdownIcon: {
        marginRight: 6,
    },
    dropdownText: {
        fontSize: 12.5,
        color: COLORS.title,
        fontFamily: 'OpenSans-Medium',
        flexShrink: 1,
    },
    dropdownChevron: {
        marginLeft: 5,
    },
    resetPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        height: 32,
        paddingHorizontal: 10,
        borderRadius: 999,
        borderWidth: 1,
        backgroundColor: COLORS.white,
    },
    resetPillText: {
        fontSize: 11.5,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '600',
    },
    resultText: {
        fontSize: 12,
        color: COLORS.text,
        fontFamily: 'OpenSans-Regular',
    },
    resultCount: {
        color: COLORS.title,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '700',
    },
    refreshCircle: {
        width: 36,
        height: 36,
        borderRadius: 999,
        backgroundColor: '#F4F4F6',
        borderWidth: 1.2,
        borderColor: '#E5E7EB',
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: COLORS.overlay,
        justifyContent: 'flex-end',
    },
    modalSheet: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 18,
        paddingTop: 10,
        paddingBottom: 24,
        maxHeight: '62%',
    },
    sheetHandle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.grayLight,
        alignSelf: 'center',
        marginBottom: 14,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    modalTitle: {
        ...FONTS.h6,
        color: COLORS.title,
        fontSize: 16,
    },
    modalCloseBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F4F4F6',
        alignItems: 'center',
        justifyContent: 'center',
    },
    optionsList: {
        paddingBottom: 8,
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
        marginBottom: 7,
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
});

export default ModernFilterBar;
