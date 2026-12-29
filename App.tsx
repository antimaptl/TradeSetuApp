import 'react-native-gesture-handler';
import React, { Component } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import store, { persistor } from './app/store/store';
import Routes from './app/Navigations/Route';
import GlobalAlert from './app/components/Modal/GlobalAlert';
import { NetworkProvider, useNetwork } from './app/context/NetworkContext';
import NoInternetConnection from './app/components/NoInternetConnection';
import ServerUnavailable from './app/components/ServerUnavailable';
import { COLORS } from './app/constants/theme';

function AppContent() {
  const { status } = useNetwork();
  return (
    <>
      <Routes />
      <GlobalAlert />
      {status === 'no_internet' && <NoInternetConnection />}
      {status === 'server_down' && <ServerUnavailable />}
    </>
  );
}

export default class App extends Component {
  render() {
    return (
      <SafeAreaProvider>
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: COLORS.backgroundColor,
          }}
        >
          <StatusBar barStyle="dark-content" backgroundColor={COLORS.backgroundColor} />
          <Provider store={store}>
            <PersistGate loading={null} persistor={persistor}>
              <NetworkProvider>
                <AppContent />
              </NetworkProvider>
            </PersistGate>
          </Provider>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }
};

