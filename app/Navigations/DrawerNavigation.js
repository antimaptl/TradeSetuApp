import React, { useContext, useState, useRef, useEffect, useCallback } from 'react';
import { Animated, View, Dimensions, StyleSheet, Pressable, BackHandler } from 'react-native';
import { NavigationContext } from '@react-navigation/native';
import CustomDrawer from './CustomDrawer';
import BottomNavigation from './BottomNavigation';

import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';

const { width } = Dimensions.get('window');
const DRAWER_WIDTH = width * 0.68;

const DrawerNavigation = (props) => {
    const [isOpen, setIsOpen] = useState(false);
    const isOpenRef = useRef(false);
    // Slide animation value starting off-screen
    const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

    // Read parent navigation context
    const parentNavigation = useContext(NavigationContext);

    const openDrawer = useCallback(() => {
        isOpenRef.current = true;
        setIsOpen(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
        }).start();
    }, [slideAnim]);

    const closeDrawer = useCallback(() => {
        Animated.timing(slideAnim, {
            toValue: -DRAWER_WIDTH,
            duration: 200,
            useNativeDriver: true,
        }).start(() => {
            isOpenRef.current = false;
            setIsOpen(false);
        });
    }, [slideAnim]);

    const toggleDrawer = useCallback(() => {
        if (isOpenRef.current) {
            closeDrawer();
        } else {
            openDrawer();
        }
    }, [closeDrawer, openDrawer]);

    // Listen to Android hardware back button when drawer is open
    useEffect(() => {
        const backAction = () => {
            if (isOpenRef.current) {
                closeDrawer();
                return true;
            }
            return false;
        };

        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            backAction
        );

        return () => backHandler.remove();
    }, [closeDrawer]);

    // Create a stable modified navigation object that adds openDrawer/closeDrawer/toggleDrawer
    const customNavigation = React.useMemo(() => {
        return {
            ...props.navigation,
            ...parentNavigation,
            openDrawer,
            closeDrawer,
            toggleDrawer,
        };
    }, [props.navigation, parentNavigation, openDrawer, closeDrawer, toggleDrawer]);

    return (
        <NavigationContext.Provider value={customNavigation}>
            <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
                <View style={{ flex: 1, position: 'relative' }}>

                    {/* Main Content */}
                    <BottomNavigation navigation={customNavigation} />

                    {/* Backdrop Overlay */}
                    {isOpen && (
                        <Pressable
                            style={StyleSheet.absoluteFill}
                            onPress={closeDrawer}
                        >
                            <Animated.View
                                style={[
                                    StyleSheet.absoluteFill,
                                    {
                                        backgroundColor: '#FFB7CC',
                                        opacity: slideAnim.interpolate({
                                            inputRange: [-DRAWER_WIDTH, 0],
                                            outputRange: [0, 0.16],
                                        }),
                                    },
                                ]}
                            />
                        </Pressable>
                    )}

                    {/* Sliding Sidebar Menu */}
                    <Animated.View
                        style={[
                            styles.drawerContainer,
                            {
                                width: DRAWER_WIDTH,
                                transform: [{ translateX: slideAnim }],
                            },
                        ]}
                    >
                        <CustomDrawer navigation={customNavigation} />
                    </Animated.View>
                </View>
            </SafeAreaView>
        </NavigationContext.Provider>
    );
};

const styles = StyleSheet.create({
    drawerContainer: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 9999,
        backgroundColor: '#fff',
        borderTopRightRadius: 28,
        borderBottomRightRadius: 28,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: {
            width: 4,
            height: 0,
        },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 8,
    },
});

export default DrawerNavigation;