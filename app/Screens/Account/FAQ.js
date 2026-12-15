import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, LayoutAnimation, Platform, UIManager, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Header from '../../layout/Header';
import FeatherIcon from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';

if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

const FAQParam = [
    {
        question: "How do I create a new contract?",
        answer: "To create a new contract, navigate to the 'Create Contract' tab in the bottom menu. Fill in the required details such as party names, commodity, quantity, and price, then submit the form.",
    },
    {
        question: "How can I track my shipment?",
        answer: "You can track your shipment by going to the 'Orders' section or using the 'Delivery Tracking' feature from the home screen quick actions.",
    },
    {
        question: "What payment methods are supported?",
        answer: "We support various payment methods including Net Banking, UPI, and Credit/Debit cards. You can manage your payment settings in the Profile section.",
    },
    {
        question: "How do I change my password?",
        answer: "Go to Profile > Account Settings > Security. From there, you can choose 'Change Password' to update your credentials.",
    },
    {
        question: "Can I cancel a contract?",
        answer: "Yes, contracts can be cancelled if they are in a 'Pending' state. Go to 'All Contracts', select the contract, and choose the 'Cancel' option.",
    },
    {
        question: "How do I contact support?",
        answer: "You can contact our support team through the 'Help & Support' section or email us mainly at tradesetuhub@gmail.com.",
    },
];

const AccordionItem = ({ item, expanded, onPress }) => {
    return (
        <View style={styles.accordionContainer}>
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={onPress}
                style={styles.accordionHeader}
            >
                <Text style={styles.questionText}>{item.question}</Text>
                <View style={[styles.iconContainer, expanded && styles.iconContainerActive]}>
                    <FeatherIcon name={expanded ? "minus" : "plus"} size={18} color={expanded ? COLORS.white : COLORS.text} />
                </View>
            </TouchableOpacity>
            {expanded && (
                <View style={styles.accordionBody}>
                    <Text style={styles.answerText}>{item.answer}</Text>
                </View>
            )}
        </View>
    );
};

const FAQ = () => {
    const [activeindex, setActiveIndex] = useState(null);

    const handleAccordionClick = (index) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setActiveIndex(index === activeindex ? null : index);
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header title="FAQ & Support" titleLeft leftIcon={'back'} />
            <ScrollView contentContainerStyle={{ paddingBottom: 30, paddingTop: 15, paddingHorizontal: 20 }}>

                <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 5 }}>Frequently Asked Questions</Text>
                <Text style={{ ...FONTS.font, color: COLORS.text, marginBottom: 20 }}>Find answers to common questions about TradeSetu.</Text>

                {FAQParam.map((item, index) => (
                    <AccordionItem
                        key={index}
                        item={item}
                        expanded={activeindex === index}
                        onPress={() => handleAccordionClick(index)}
                    />
                ))}

                <View style={styles.contactCard}>
                    <LinearGradient
                        colors={['#E6F0FF', '#F0F4FF']}
                        style={styles.contactGradient}
                    >
                        <View style={styles.contactIcon}>
                            <FeatherIcon name="headphones" size={32} color={COLORS.primary} />
                        </View>
                        <Text style={{ ...FONTS.h6, color: COLORS.title, marginTop: 10, marginBottom: 5 }}>Still need help?</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginBottom: 15 }}>
                            Our support team is available 24/7 to assist you with any issues.
                        </Text>
                        <TouchableOpacity
                            style={styles.contactBtn}
                            activeOpacity={0.8}
                            onPress={() => Linking.openURL('mailto:tradesetuhub@gmail.com').catch(err => console.error("Error opening mail app", err))}
                        >
                            <Text style={{ ...FONTS.font, color: COLORS.white, fontWeight: '600' }}>Contact Support</Text>
                        </TouchableOpacity>
                    </LinearGradient>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    accordionContainer: {
        marginBottom: 15,
        backgroundColor: COLORS.white,
        borderRadius: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    accordionHeader: {
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    questionText: {
        ...FONTS.font,
        fontSize: 15,
        color: COLORS.title,
        fontWeight: '600',
        flex: 1,
        marginRight: 10,
    },
    iconContainer: {
        height: 30,
        width: 30,
        borderRadius: 15,
        backgroundColor: '#F5F5F5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconContainerActive: {
        backgroundColor: COLORS.primary,
    },
    accordionBody: {
        paddingHorizontal: 15,
        paddingBottom: 20,
        paddingTop: 0,
    },
    answerText: {
        ...FONTS.font,
        color: COLORS.text,
        lineHeight: 22,
    },
    contactCard: {
        marginTop: 10,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    contactGradient: {
        padding: 25,
        alignItems: 'center',
    },
    contactIcon: {
        height: 60,
        width: 60,
        borderRadius: 30,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    contactBtn: {
        paddingHorizontal: 25,
        paddingVertical: 12,
        backgroundColor: COLORS.primary,
        borderRadius: 30,
        marginTop: 5,
    },
});

export default FAQ;
