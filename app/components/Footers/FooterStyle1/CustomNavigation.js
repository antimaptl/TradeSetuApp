import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, Animated } from 'react-native';
import { COLORS, FONTS, SIZES } from '../../../constants/theme';

import home from '../../../assets/images/icons/home.png';
import market from '../../../assets/images/icons/clock.png';
import exchange from '../../../assets/images/icons/exchange.png';
import wallet from '../../../assets/images/icons/wallet.png';
import profile from '../../../assets/images/icons/user.png';

const CustomNavigation = ({state,navigation,descriptors}) => {
    
    const offset = React.useRef(new Animated.Value(SIZES.width / 2.5)).current;
    const icon1 = React.useRef(new Animated.Value(0)).current;
    const icon2 = React.useRef(new Animated.Value(0)).current;
    const icon3 = React.useRef(new Animated.Value(10)).current;
    const icon4 = React.useRef(new Animated.Value(0)).current;
    const icon5 = React.useRef(new Animated.Value(0)).current;

    return (
        <>
            <View style={{
                height:60,
                flexDirection:'row',
                backgroundColor: COLORS.white,
                shadowColor: "rgba(0,0,0,.6)",
                shadowOffset: {
                    width: 0,
                    height: 4,
                },
                shadowOpacity: 0.30,
                shadowRadius: 4.65,

                elevation: 8,
            }}>
                <Animated.View
                    style={[{
                        transform: [{ translateX: offset }]
                    }]}
                >
                    <View style={{
                        width:SIZES.width / 5,
                        position:'absolute',
                        zIndex:1,
                        top: 7.5,
                        left:0,
                        alignItems:'center',
                        justifyContent:'center',
                    }}>
                        <View
                            style={{
                                height:45,
                                width:45,
                                borderRadius:45,
                                backgroundColor:COLORS.primary,
                            }}
                        />
                    </View>
                </Animated.View>
                {state.routes.map((route, index) => {

                    const { options } = descriptors[route.key];
                    const label =
                    options.tabBarLabel !== undefined
                        ? options.tabBarLabel
                        : options.title !== undefined
                        ? options.title
                        : route.name;

                    const isFocused = state.index === index;
                    
                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate({ name: route.name, merge: true });
                        }

                        let a = 0;
                        let target1 = 0, target2 = 0, target3 = 0, target4 = 0, target5 = 0;

                        if(route.name == "Home"){
                            a = 0;
                            target1 = 10;
                        }else if(route.name == "Markets"){
                            a = SIZES.width / 5;
                            target2 = 10;
                        }else if(route.name == "Change"){
                            a = SIZES.width / 2.5;
                            target3 = 10;
                        }else if(route.name == "Wallet"){
                            a = SIZES.width / 2.5 + SIZES.width / 5;
                            target4 = 10;
                        }else if(route.name == "Profile"){
                            a = SIZES.width - SIZES.width / 5;
                            target5 = 10;
                        }

                        Animated.parallel([
                            Animated.spring(offset, {
                                toValue: a,
                                useNativeDriver: true,
                            }),
                            Animated.spring(icon1, {
                                toValue: target1,
                                useNativeDriver: true,
                            }),
                            Animated.spring(icon2, {
                                toValue: target2,
                                useNativeDriver: true,
                            }),
                            Animated.spring(icon3, {
                                toValue: target3,
                                useNativeDriver: true,
                            }),
                            Animated.spring(icon4, {
                                toValue: target4,
                                useNativeDriver: true,
                            }),
                            Animated.spring(icon5, {
                                toValue: target5,
                                useNativeDriver: true,
                            }),
                        ]).start();

                    }

                    return(
                        <View style={styles.tabItem} key={index}>
                            <TouchableOpacity
                                style={styles.tabLink}
                                onPress={onPress}
                            >
                                <Animated.View
                                    style={[{
                                        transform: [{
                                            translateY: route.name == "Home" ? icon1 :
                                                        route.name == "Markets" ? icon2 :
                                                        route.name == "Change" ? icon3 :
                                                        route.name == "Wallet" ? icon4 :
                                                        route.name == "Profile" ? icon5 : 0
                                        }]
                                    }]}
                                >
                                    <Image
                                        style={{
                                            height:20,
                                            width:20,
                                            resizeMode:'contain',
                                            marginBottom:4,
                                            opacity:isFocused ? 1 : .6,
                                            tintColor:isFocused ? COLORS.white : COLORS.text,
                                        }}
                                        source={
                                            label === "Home" ? home :
                                            label === "Markets" ? market:
                                            label === "Change" ? exchange:
                                            label === "Wallet" ? wallet :
                                            label === "Profile" && profile
                                        }
                                    />
                                </Animated.View>
                                <Text style={{...FONTS.fontSm,color:COLORS.text,opacity: isFocused ? 0 : 1}}>{label}</Text>
                            </TouchableOpacity>
                        </View>
                    )
                })}
            </View>
        </>
    );
};



const styles = StyleSheet.create({
    tabLink:{
        alignItems:'center',
    },
    tabItem:{
        flex:1,
        alignItems:'center',
        justifyContent:'center',
    },
    navText:{
        ...FONTS.fontSm,
    }
})


export default CustomNavigation;