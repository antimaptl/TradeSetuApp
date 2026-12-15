import React from 'react';
import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Header from '../../layout/Header';
import LinearGradient from 'react-native-linear-gradient';

const TermsAndConditions = () => {
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
            <Header title="Terms & Conditions" titleLeft leftIcon={'back'} />
            <ScrollView contentContainerStyle={{ padding: 20 }}>
                <LinearGradient
                    colors={['#f8f9fa', '#e9ecef']}
                    style={styles.card}
                >
                    <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 10 }}>User Agreement</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, lineHeight: 22, marginBottom: 15 }}>
                        Welcome to TradeSetu. By accessing our application, you agree to be bound by these terms and conditions. Please read them carefully.
                    </Text>

                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginTop: 10, marginBottom: 8 }}>1. Services</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, lineHeight: 22, marginBottom: 15 }}>
                        TradeSetu provides a platform for trading commodities, managing contracts, and logistics. We act as a facilitator and are not a party to the contracts between buyers and sellers.
                    </Text>

                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginTop: 10, marginBottom: 8 }}>2. User Integrity</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, lineHeight: 22, marginBottom: 15 }}>
                        You agree to provide accurate and complete information when creating an account and listing commodities. Any fraudulent activity will result in immediate termination of your account.
                    </Text>

                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginTop: 10, marginBottom: 8 }}>3. Privacy Policy</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, lineHeight: 22, marginBottom: 15 }}>
                        Your privacy is important to us. Please refer to our Privacy Policy to understand how we collect, use, and protect your personal information.
                    </Text>

                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginTop: 10, marginBottom: 8 }}>4. Modifications</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, lineHeight: 22, marginBottom: 15 }}>
                        We reserve the right to modify these terms at any time. Continued use of the application following any changes indicates your acceptance of the new terms.
                    </Text>
                </LinearGradient>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    card: {
        padding: 20,
        borderRadius: 15,
        marginBottom: 20,
    }
});

export default TermsAndConditions;
