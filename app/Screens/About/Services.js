import React, { useEffect, useRef } from 'react';
import { ScrollView, Text, View, StyleSheet, TouchableOpacity, Dimensions, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS } from '../../constants/theme';
import Header from '../../layout/Header';
import FeatherIcon from 'react-native-vector-icons/Feather';

const { width } = Dimensions.get('window');

const SERVICES_DATA = [
    {
        icon: 'file-text',
        title: 'Contract Management',
        desc: 'Create & track contracts.',
        bg: '#FFE5D9',
        iconColor: '#FF9F43',
    },
    {
        icon: 'truck',
        title: 'Logistics Support',
        desc: 'Real-time tracking.',
        bg: '#E0F7FA',
        iconColor: '#00BCD4',
    },
    {
        icon: 'check-square',
        title: 'Quality Assurance',
        desc: 'Verified checks.',
        bg: '#F3E5F5',
        iconColor: '#9C27B0',
    },
    {
        icon: 'dollar-sign',
        title: 'Secure Payments',
        desc: 'Fast processing.',
        bg: '#FFF8E1',
        iconColor: '#FFC107',
    },
    {
        icon: 'pie-chart',
        title: 'Market Insights',
        desc: 'Trends & data.',
        bg: '#FFEBEE',
        iconColor: '#E91E63',
    },
    {
        icon: 'users',
        title: 'Trade Network',
        desc: 'Connect with pros.',
        bg: '#E8EAF6',
        iconColor: '#3F51B5',
    },
];

const ServiceCard = ({ item, index }) => {
    const translateY = useRef(new Animated.Value(30)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.spring(translateY, {
                toValue: 0,
                damping: 14,
                stiffness: 100,
                delay: index * 50,
                useNativeDriver: true,
            }),
            Animated.timing(opacity, {
                toValue: 1,
                duration: 400,
                delay: index * 50,
                useNativeDriver: true,
            })
        ]).start();
    }, []);

    return (
        <Animated.View style={[
            styles.serviceCardWrapper,
            {
                opacity: opacity,
                transform: [{ translateY: translateY }]
            }
        ]}>
            <TouchableOpacity
                style={[styles.serviceCard, { backgroundColor: item.bg }]}
                activeOpacity={0.9}
            >
                <View style={[styles.iconContainer, { backgroundColor: 'rgba(255,255,255,0.6)' }]}>
                    <FeatherIcon name={item.icon} size={32} color={item.iconColor} />
                </View>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDesc}>{item.desc}</Text>
            </TouchableOpacity>
        </Animated.View>
    );
};

const Services = () => {
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
            <Header title="Services" titleLeft leftIcon={'back'} />
            <ScrollView contentContainerStyle={{ padding: 20 }}>

                <View style={{ marginBottom: 30, marginTop: 10 }}>
                    <Text style={{ ...FONTS.h3, color: COLORS.title, marginBottom: 8, fontWeight: '800', fontSize: 28 }}>
                        Discover Our <Text style={{ color: COLORS.primary }}>Services</Text>
                    </Text>
                    <Text style={{ ...FONTS.font, color: '#95a5a6', fontSize: 16, lineHeight: 24 }}>
                        Powerful tools designed to streamline your agricultural trade journey.
                    </Text>
                    <View style={styles.headerLine} />
                </View>

                <View style={styles.gridContainer}>
                    {SERVICES_DATA.map((item, index) => (
                        <ServiceCard key={index} item={item} index={index} />
                    ))}
                </View>

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    headerLine: {
        height: 4,
        width: 40,
        backgroundColor: COLORS.primary,
        marginTop: 15,
        borderRadius: 2,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    serviceCardWrapper: {
        width: (width - 55) / 2,
        marginBottom: 20,
    },
    serviceCard: {
        width: '100%',
        padding: 20,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
        height: 180, // Fixed height for uniformity
    },
    iconContainer: {
        height: 60,
        width: 60,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 15,
    },
    cardTitle: {
        ...FONTS.font,
        fontSize: 15,
        fontWeight: 'bold',
        color: '#2D3436',
        marginBottom: 6,
        textAlign: 'center',
    },
    cardDesc: {
        ...FONTS.fontXs,
        color: '#636E72',
        textAlign: 'center',
        lineHeight: 16,
    }
});

export default Services;
