import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppState } from 'react-native';

const NetworkContext = createContext({
    isConnected: true,
    checkConnection: async () => true,
});

const listeners = new Set();

/**
 * Global function that can be called from outside React (e.g. Axios interceptors)
 * to instantly mark the app as offline.
 */
export const notifyOffline = () => {
    console.log('[NetworkContext] notifyOffline: Triggering offline state');
    listeners.forEach(listener => listener(false));
};

export const NetworkProvider = ({ children }) => {
    const [isConnected, setIsConnected] = useState(true);

    const checkConnection = async () => {
        console.log('[NetworkContext] checkConnection: Checking connection...');
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 6000);

            const response = await fetch('https://clients3.google.com/generate_204', {
                method: 'HEAD',
                headers: { 'Cache-Control': 'no-cache' },
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            const online = response.status >= 200 && response.status < 400;
            console.log('[NetworkContext] checkConnection result:', online);
            setIsConnected(online);
            return online;
        } catch (e) {
            console.log('[NetworkContext] checkConnection failed:', e.message);
            setIsConnected(false);
            return false;
        }
    };

    useEffect(() => {
        const handler = (status) => {
            setIsConnected(status);
        };
        listeners.add(handler);

        // Run initial check
        checkConnection();

        // Check connection when app returns to foreground
        const subscription = AppState.addEventListener('change', (nextAppState) => {
            if (nextAppState === 'active') {
                checkConnection();
            }
        });

        // Auto-reconnect checker when offline
        const interval = setInterval(() => {
            if (!isConnected) {
                checkConnection();
            }
        }, 12000);

        return () => {
            listeners.delete(handler);
            subscription.remove();
            clearInterval(interval);
        };
    }, [isConnected]);

    return (
        <NetworkContext.Provider value={{ isConnected, checkConnection }}>
            {children}
        </NetworkContext.Provider>
    );
};

export const useNetwork = () => useContext(NetworkContext);
