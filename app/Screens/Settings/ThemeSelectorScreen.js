import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FeatherIcon from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS } from '../../constants/theme';
import Header from '../../layout/Header';
import { GlobalStyleSheet } from '../../constants/StyleSheet';

const ThemeSelectorScreen = () => {
    // Default to 'Gradient'
    const [selectedTheme, setSelectedTheme] = useState('gradient');

    const themes = [
        {
            id: 'gradient',
            name: 'Gradient (Current)',
            description: 'Light Pink to Lavender gradient. Matches your Dashboard and Profile screen. Soft & Premium.',
            color: '#FE4487',
            gradient: ['#FFF0F5', '#E6E6FA']
        },
        {
            id: 'blue',
            name: 'Corporate Blue',
            description: 'Clean, professional, and trustworthy. Minimalist white background.',
            color: '#2196F3',
            gradient: ['#E3F2FD', '#FFFFFF']
        },
        {
            id: 'dark',
            name: 'Modern Dark',
            description: 'Luxury dark mode with gold accents. Exclusive feel.',
            color: '#1a1a1a',
            gradient: ['#2C2C2C', '#000000']
        },
        {
            id: 'glass',
            name: 'Floating Glass',
            description: 'Artistic, translucent layers on a colorful background. Very trendy.',
            color: 'teal',
            gradient: ['#E0F7FA', '#E1BEE7']
        }
    ];

    const ThemeCard = ({ item }) => {
        const isSelected = selectedTheme === item.id;

        return (
            <TouchableOpacity
                onPress={() => setSelectedTheme(item.id)}
                activeOpacity={0.9}
                style={[
                    styles.card,
                    isSelected && styles.activeCard
                ]}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={[styles.colorPreview, { backgroundColor: item.color }]}>
                        {isSelected && <FeatherIcon name="check" size={16} color="#fff" />}
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 4 }}>{item.name}</Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text, lineHeight: 18 }}>{item.description}</Text>
                    </View>
                </View>
                {/* Visual Flair based on theme */}
                <LinearGradient
                    colors={item.gradient}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{
                        height: 6,
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        borderBottomLeftRadius: 12,
                        borderBottomRightRadius: 12,
                    }}
                />
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Select Theme'}
            />
            <ScrollView contentContainerStyle={{ paddingBottom: 30, paddingHorizontal: 15, paddingTop: 20 }}>
                {themes.map((theme) => (
                    <ThemeCard key={theme.id} item={theme} />
                ))}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 15,
        paddingBottom: 25, // Extra space for bottom bar
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#eee',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
        position: 'relative',
        overflow: 'hidden'
    },
    activeCard: {
        borderColor: COLORS.primary,
        borderWidth: 1.5,
        backgroundColor: '#fff',
    },
    colorPreview: {
        height: 40,
        width: 40,
        borderRadius: 20,
        marginRight: 15,
        alignItems: 'center',
        justifyContent: 'center',
    }
});

export default ThemeSelectorScreen;
