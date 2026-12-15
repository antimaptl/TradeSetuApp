import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { Animated, View, Dimensions, StyleSheet, Pressable, BackHandler } from 'react-native';
import { NavigationContext } from '@react-navigation/native';
import CustomDrawer from './CustomDrawer';
import BottomNavigation from './BottomNavigation';

import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';

const { width } = Dimensions.get('window');
const DRAWER_WIDTH = width * 0.78;

const DrawerNavigation = (props) => {
    const [isOpen, setIsOpen] = useState(false);
    // Slide animation value starting off-screen
    const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
    
    // Read parent navigation context
    const parentNavigation = useContext(NavigationContext);

    const openDrawer = () => {
        setIsOpen(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
        }).start();
    };

    const closeDrawer = () => {
        Animated.timing(slideAnim, {
            toValue: -DRAWER_WIDTH,
            duration: 200,
            useNativeDriver: true,
        }).start(() => setIsOpen(false));
    };

    const toggleDrawer = () => {
        if (isOpen) {
            closeDrawer();
        } else {
            openDrawer();
        }
    };

    // Listen to Android hardware back button when drawer is open
    useEffect(() => {
        const backAction = () => {
            if (isOpen) {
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
    }, [isOpen]);

    // Create a modified navigation object that overrides or adds openDrawer/closeDrawer/toggleDrawer
    const customNavigation = React.useMemo(() => {
        return {
            ...props.navigation,
            ...parentNavigation,
            openDrawer,
            closeDrawer,
            toggleDrawer,
        };
    }, [props.navigation, parentNavigation, isOpen]);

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
                                        backgroundColor: '#000',
                                        opacity: slideAnim.interpolate({
                                            inputRange: [-DRAWER_WIDTH, 0],
                                            outputRange: [0, 0.45],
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
        shadowColor: '#000',
        shadowOffset: {
            width: 2,
            height: 0,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 10,
    },
});

export default DrawerNavigation;