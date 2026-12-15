import React from "react";
import { 
  NavigationContainer
} from '@react-navigation/native';
import StackNavigator from "./StackNavigator";
import { SafeAreaProvider } from "react-native-safe-area-context";


const Routes = () => {
  
  return (
    <SafeAreaProvider>
        <NavigationContainer>
          <StackNavigator/>
        </NavigationContainer>
    </SafeAreaProvider>
  );
  
};
export default Routes;
