import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import NetInfo from '@react-native-community/netinfo';
import offlineQueueManager from '../services/api/offlineQueueManager';
import axiosInstance from '../services/api/axiosInstance';

const NetworkContext = createContext({
    isConnected: true,
    isInternetReachable: true,
    queueCount: 0,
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
    const [isInternetReachable, setIsInternetReachable] = useState(true);
    const [queueCount, setQueueCount] = useState(0);
    const prevConnectedRef = useRef(true);

    const checkConnection = async () => {
        try {
            const state = await NetInfo.fetch();
            const online = Boolean(state.isConnected && state.isInternetReachable !== false);
            setIsConnected(online);
            setIsInternetReachable(Boolean(state.isInternetReachable));
            return online;
        } catch (error) {
            console.error('[NetworkContext] checkConnection error:', error);
            return false;
        }
    };

    useEffect(() => {
        // Subscribe to offline queue count changes
        const unsubscribeQueue = offlineQueueManager.subscribe((count) => {
            setQueueCount(count);
        });

        // Global manual offline listener trigger (from Axios interceptor)
        const handler = (status) => {
            setIsConnected(status);
        };
        listeners.add(handler);

        // Native OS NetInfo Listener (WiFi, Cellular, Reachability)
        const unsubscribeNetInfo = NetInfo.addEventListener((state) => {
            const online = Boolean(state.isConnected && state.isInternetReachable !== false);
            console.log(`[NetworkContext] NetInfo Event - Network Type: ${state.type}, IsConnected: ${state.isConnected}, Reachable: ${state.isInternetReachable}`);

            setIsConnected(online);
            setIsInternetReachable(Boolean(state.isInternetReachable));

            // Automatic Sync Trigger: Transitioning from Offline -> Online
            if (!prevConnectedRef.current && online) {
                console.log('[NetworkContext] Connection restored (Offline -> Online). Flushing offline request queue...');
                offlineQueueManager.processQueue(axiosInstance);
            }
            prevConnectedRef.current = online;
        });

        // Initial check on mount
        checkConnection();

        return () => {
            listeners.delete(handler);
            unsubscribeNetInfo();
            unsubscribeQueue();
        };
    }, []);

    return (
        <NetworkContext.Provider
            value={{
                isConnected,
                isInternetReachable,
                queueCount,
                checkConnection,
            }}
        >
            {children}
        </NetworkContext.Provider>
    );
};

export const useNetwork = () => useContext(NetworkContext);
