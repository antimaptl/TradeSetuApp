import React from 'react';
import { ScrollView, Text, View, Image, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES, IMAGES } from '../../constants/theme';
import Header from '../../layout/Header';
import LinearGradient from 'react-native-linear-gradient';
import FeatherIcon from 'react-native-vector-icons/Feather';

const AboutUs = () => {
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header title="About Us" titleLeft leftIcon={'back'} />
            <ScrollView contentContainerStyle={{ padding: 20 }}>

                {/* Hero Section */}
                <View style={{ alignItems: 'center', marginBottom: 30 }}>
                    <View style={styles.logoContainer}>
                        <FeatherIcon name="box" size={40} color={COLORS.primary} />
                    </View>
                    <Text style={{ ...FONTS.h4, color: COLORS.title, marginTop: 15, marginBottom: 5 }}>TradeSetu</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text }}>Bridging the Gap in Agri-Trade</Text>
                </View>

                {/* Mission Card */}
                <LinearGradient
                    colors={['#ffffff', '#f0f4ff']}
                    style={styles.card}
                >
                    <View style={styles.iconCircle}>
                        <FeatherIcon name="target" size={24} color={COLORS.primary} />
                    </View>
                    <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 10 }}>Our Mission</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, lineHeight: 22 }}>
                        To revolutionize the agricultural trading landscape by providing a transparent, efficient, and secure platform for buyers, sellers, and intermediaries to connect and transact.
                    </Text>
                </LinearGradient>

                {/* Vision Card */}
                <LinearGradient
                    colors={['#ffffff', '#fff0f5']}
                    style={styles.card}
                >
                    <View style={[styles.iconCircle, { backgroundColor: '#ffe5ec' }]}>
                        <FeatherIcon name="eye" size={24} color={COLORS.danger} />
                    </View>
                    <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 10 }}>Our Vision</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, lineHeight: 22 }}>
                        To be the global leader in digital agri-trade solutions, empowering stakeholders with technology-driven tools for sustainable growth and profitability.
                    </Text>
                </LinearGradient>

                {/* Why Choose Us */}
                <View style={{ marginTop: 10 }}>
                    <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 15 }}>Why Choose Us?</Text>

                    <View style={styles.featureRow}>
                        <FeatherIcon name="check-circle" size={20} color={COLORS.success} />
                        <Text style={styles.featureText}>Transparent Pricing & Contracts</Text>
                    </View>
                    <View style={styles.featureRow}>
                        <FeatherIcon name="check-circle" size={20} color={COLORS.success} />
                        <Text style={styles.featureText}>Verified Entities & Parties</Text>
                    </View>
                    <View style={styles.featureRow}>
                        <FeatherIcon name="check-circle" size={20} color={COLORS.success} />
                        <Text style={styles.featureText}>Secure & Fast Payments</Text>
                    </View>
                    <View style={styles.featureRow}>
                        <FeatherIcon name="check-circle" size={20} color={COLORS.success} />
                        <Text style={styles.featureText}>End-to-End Logistics Support</Text>
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    logoContainer: {
        height: 80,
        width: 80,
        borderRadius: 20,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 5,
    },
    card: {
        padding: 20,
        borderRadius: 16,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    iconCircle: {
        height: 50,
        width: 50,
        borderRadius: 25,
        backgroundColor: '#e6f0ff',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 15,
    },
    featureRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        backgroundColor: COLORS.white,
        padding: 12,
        borderRadius: 10,
    },
    featureText: {
        ...FONTS.font,
        color: COLORS.text,
        marginLeft: 10,
        fontWeight: '500',
    }
});

export default AboutUs;
