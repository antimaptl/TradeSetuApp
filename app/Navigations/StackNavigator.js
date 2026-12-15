import React from "react";
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { routes } from './routesConfig';

const Stack = createNativeStackNavigator();

/**
 * StackNavigator Component
 * Refactored Production-Level Clean Stack Navigator.
 * Dynamically maps routes from routesConfig to avoid boilerplate & improve readability.
 */
const StackNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      detachInactiveScreens={true}
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: "transparent" },
      }}
    >
      {routes.map((route) => (
        <Stack.Screen
          key={route.name}
          name={route.name}
          component={route.component}
        />
      ))}
    </Stack.Navigator>
  );
};

export default StackNavigator;
