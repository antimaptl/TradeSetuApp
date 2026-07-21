import React from 'react';
import { Image, ScrollView, Text, View, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomButton from '../../components/CustomButton';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import FeatherIcon from "react-native-vector-icons/Feather";
import FontAwesome5Brands from "react-native-vector-icons/FontAwesome5Pro";
import Swiper from 'react-native-swiper';

const { width } = Dimensions.get('window');

const SwiperData = [
    {
        title: 'WELCOME ONBOARD!',
        desc: 'Trade Commodities with Ease',
        image: IMAGES.welcome1,
    },
    {
        title: 'CONNECTING PRODUCERS\n& BUYERS GLOBALLY',
        desc: 'Rice, Corn, Wheat, Amla & More',
        image: IMAGES.welcome2,
    },
    {
        title: 'START YOUR TRADING\nJOURNEY NOW!',
        desc: 'Simple, Secure & Rewarding',
        image: IMAGES.welcome3,
    },
]


const Welcome = (props) => {
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>

            {/* Background Blobs */}
            <View style={{
                position: 'absolute',
                top: -80,
                right: -80,
                height: 300,
                width: 300,
                backgroundColor: COLORS.primaryLight,
                borderRadius: 150,
                opacity: 0.6,
            }} />
            <View style={{
                position: 'absolute',
                bottom: -50,
                left: -50,
                height: 250,
                width: 250,
                backgroundColor: COLORS.primaryLight,
                borderRadius: 125,
                opacity: 0.6,
            }} />

            <View style={{ flex: 1 }}>

                <Swiper
                    loop={false}
                    height={'100%'}
                    dotStyle={{
                        height: 10,
                        width: 10,
                        borderRadius: 10,
                        backgroundColor: '#E0E0E0',
                        marginHorizontal: 5,
                    }}
                    activeDotStyle={{
                        height: 12,
                        width: 12,
                        borderRadius: 12,
                        backgroundColor: COLORS.primary,
                        marginHorizontal: 5,
                    }}
                    paginationStyle={{
                        bottom: 120,
                    }}
                    showsButtons={false}
                >
                    {SwiperData.map((data, index) => {
                        return (
                            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, paddingBottom: 60 }} key={index}>
                                <Image
                                    source={data.image}
                                    style={{
                                        width: width * 0.8,
                                        height: width * 0.8,
                                        resizeMode: 'contain',
                                        marginBottom: 40,
                                    }}
                                />
                                <Text style={{
                                    ...FONTS.h2,
                                    color: COLORS.title,
                                    textAlign: 'center',
                                    marginBottom: 10,
                                    textTransform: 'uppercase'
                                }}>
                                    {data.title}
                                </Text>
                                <Text style={{
                                    ...FONTS.font,
                                    fontSize: 16,
                                    color: '#757575',
                                    textAlign: 'center'
                                }}>
                                    {data.desc}
                                </Text>
                            </View>
                        )
                    })}
                </Swiper>

                <View style={{ paddingHorizontal: 30, paddingBottom: 40, position: 'absolute', bottom: 0, width: '100%' }}>
                    <CustomButton
                        onPress={() => props.navigation.navigate('SignIn')}
                        icon={<FeatherIcon name='mail' color={'#fff'} size={22} />} title={'Continue with Email'} />
                </View>
            </View>
        </SafeAreaView>
    );
};


export default Welcome;