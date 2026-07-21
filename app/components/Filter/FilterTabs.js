import React from 'react';
import { ScrollView, TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../../constants/theme';

const FilterTabs = ({ tabs, activeTab, onTabPress, containerStyle, scrollContainerStyle }) => {
    return (
        <View style={[styles.container, containerStyle]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.scrollContainer, scrollContainerStyle]}>
                {tabs.map((tab, index) => {
                    const tabValue = tab.key || tab.name || tab.value;
                    const tabLabel = tab.label || tab.name;
                    const isSelected = activeTab === tabValue;

                    return (
                        <TouchableOpacity
                            key={index}
                            onPress={() => onTabPress(tabValue)}
                            style={[
                                styles.tabItem,
                                isSelected && styles.tabItemActive
                            ]}
                        >
                            {tab.icon ? (
                                <Feather 
                                    name={tab.icon} 
                                    size={16} 
                                    color={isSelected ? COLORS.white : COLORS.text} 
                                    style={{ marginRight: 6 }} 
                                />
                            ) : null}
                            <Text style={[
                                styles.tabLabel,
                                { color: isSelected ? COLORS.white : COLORS.text }
                            ]}>
                                {tabLabel}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingVertical: 10,
        backgroundColor: COLORS.white,
    },
    scrollContainer: {
        paddingHorizontal: 15,
        gap: 10,
    },
    tabItem: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 30,
        backgroundColor: '#F0F0F0',
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 5
    },
    tabItemActive: {
        backgroundColor: COLORS.primary,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5
    },
    tabLabel: {
        ...FONTS.font,
        fontWeight: '600',
    }
});

export default FilterTabs;
