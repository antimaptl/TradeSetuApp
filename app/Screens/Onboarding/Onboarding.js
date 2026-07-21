import React from 'react';
import { Image, Text, View, Dimensions, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import Swiper from 'react-native-swiper';
import CustomButton from '../../components/CustomButton';

const { width } = Dimensions.get('window');

const SwiperData = [
    {
        title: 'Real-Time Market Data',
        desc: 'Stay updated with live Mandi prices and market trends.',
        image: IMAGES.onboarding1,
    },
    {
        title: 'Secure Logistics',
        desc: 'Hassle-free transportation for your agricultural goods.',
        image: IMAGES.onboarding2,
    },
    {
        title: 'Trusted Payments',
        desc: 'Secure and transparent transactions for every trade.',
        image: IMAGES.onboarding3,
    },
]

const Onboarding = (props) => {
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF0F5' }}>

            {/* Decorative Top Circle */}
            <View style={{
                position: 'absolute',
                top: -width * 0.5,
                left: -width * 0.2,
                height: width * 1.2,
                width: width * 1.2,
                borderRadius: width * 0.6,
                backgroundColor: COLORS.white,
                opacity: 0.5,
            }} />

            {/* Decorative Bottom Circle */}
            <View style={{
                position: 'absolute',
                bottom: -width * 0.5,
                right: -width * 0.2,
                height: width,
                width: width,
                borderRadius: width * 0.5,
                backgroundColor: COLORS.primaryLight,
                opacity: 0.4,
            }} />

            <View style={{ flex: 1 }}>
                <Swiper
                    loop={false}
                    height={'100%'}
                    dotStyle={styles.dot}
                    activeDotStyle={styles.activeDot}
                    paginationStyle={{ bottom: 130 }}
                    showsButtons={false}
                >
                    {SwiperData.map((data, index) => {
                        return (
                            <View style={styles.slide} key={index}>
                                <Image
                                    source={data.image}
                                    style={styles.image}
                                />
                                <Text style={styles.title}>{data.title}</Text>
                                <Text style={styles.desc}>{data.desc}</Text>
                            </View>
                        )
                    })}
                </Swiper>

                <View style={styles.buttonContainer}>
                    <CustomButton
                        onPress={() => props.navigation.navigate('Welcome')}
                        title="GET STARTED!"
                        color={COLORS.primary}
                        textColor={COLORS.white}
                        style={{ borderRadius: 30, shadowOpacity: 0.2, shadowRadius: 10 }}
                    />
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    slide: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 35,
        paddingBottom: 80,
    },
    image: {
        width: width * 0.85,
        height: width * 0.85,
        resizeMode: 'contain',
        marginBottom: 30,
    },
    title: {
        ...FONTS.h2,
        color: COLORS.title,
        textAlign: 'center',
        marginBottom: 15,
        fontFamily: 'Poppins-Bold',
        letterSpacing: 0.5,
    },
    desc: {
        ...FONTS.font,
        fontSize: 16,
        color: '#6A6A6A',
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: 10,
    },
    dot: {
        height: 8,
        width: 8,
        borderRadius: 4,
        backgroundColor: '#D1D1D1',
        marginHorizontal: 5,
    },
    activeDot: {
        height: 10,
        width: 25,
        borderRadius: 5,
        backgroundColor: COLORS.primary,
        marginHorizontal: 5,
    },
    buttonContainer: {
        paddingHorizontal: 30,
        paddingBottom: 50,
        position: 'absolute',
        bottom: 0,
        width: '100%',
    }
});

export default Onboarding;