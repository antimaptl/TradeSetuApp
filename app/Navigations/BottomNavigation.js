import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MainHome from '../Screens/Home/MainHome';
import CreateNewContract from '../Screens/Contract/CreateNewContract';
import AllContract from '../Screens/Contract/AllContract';
import Profile from '../Screens/Account/Profile';
import CustomBottomNavigation from './CustomBottomNavigation';

const Tab = createBottomTabNavigator();

const BottomNavigation = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
            }}
            initialRouteName={'Home'}
            tabBar={props => <CustomBottomNavigation {...props} />}
        >
            <Tab.Screen name="Home" component={MainHome} />
            <Tab.Screen name="Create Contract" component={CreateNewContract} />
            <Tab.Screen name="All Contracts" component={AllContract} />
            <Tab.Screen name="Account" component={Profile} />
        </Tab.Navigator>
    );
};

export default BottomNavigation;