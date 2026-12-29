import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import offlineQueueManager from '../services/api/offlineQueueManager';
import { checkServerHealth } from '../services/api/serverHealth';

/**
 * Connectivity states:
 * - 'checking'    : initial startup check in progress
 * - 'online'      : internet connected AND backend BASE_URL reachable
 * - 'no_internet' : device has no internet connection
 * - 'server_down' : internet is ON, but backend BASE_URL is unreachable / 502-504
 */
const RETRY_BACKOFF_SECONDS = [10, 15, 20, 30];

const NetworkContext = createContext({
    status: 'checking',
    isConnected: true,
    isInternetReachable: true,
    isServerReachable: true,
    serverStatusCode: 0,
    retryInSeconds: 0,
    queueCount: 0,
    reconnectCount: 0,
    checkConnection: async () => true,
    checkConnectivity: async () => ({
        status: 'online',
        isConnected: true,
        isServerReachable: true,
    }),
});

const eventListeners = new Set();

const emit = (event) => {
    eventListeners.forEach((listener) => {
        try {
            listener(event);
        } catch (err) {
            console.error('[NetworkContext] listener error:', err);
        }
    });
};

/**
 * Called from axiosInstance when a request fails with no HTTP response
 * (Network Error / timeout). Re-verifies NetInfo + BASE_URL before locking UI.
 */
export const notifyNetworkError = () => {
    emit({ type: 'NETWORK_ERROR' });
};

/**
 * Backward-compatible alias for any older callers.
 */
export const notifyOffline = notifyNetworkError;

/**
 * Called from axiosInstance on HTTP 502 / 503 / 504 responses.
 */
export const notifyServerDown = (statusCode = 0) => {
    emit({ type: 'SERVER_DOWN', statusCode });
};

/**
 * Called from axiosInstance whenever the backend returns a live HTTP response
 * (2xx / 3xx / 4xx / non-gateway 5xx). Silently ignored if already online.
 */
export const notifyServerUp = () => {
    emit({ type: 'SERVER_UP' });
};

const flushOfflineQueue = () => {
    try {
        const axiosInstance = require('../services/api/axiosInstance').default;
        offlineQueueManager.processQueue(axiosInstance);
    } catch (err) {
        console.error('[NetworkContext] Failed to flush offline queue:', err);
    }
};

export const NetworkProvider = ({ children }) => {
    const [status, setStatus] = useState('checking');
    const [isInternetReachable, setIsInternetReachable] = useState(true);
    const [serverStatusCode, setServerStatusCode] = useState(0);
    const [retryInSeconds, setRetryInSeconds] = useState(0);
    const [queueCount, setQueueCount] = useState(0);
    const [reconnectCount, setReconnectCount] = useState(0);

    const statusRef = useRef('checking');
    const retryAttemptRef = useRef(0);
    const pollTimerRef = useRef(null);
    const countdownTimerRef = useRef(null);
    const checkInFlightRef = useRef(null);
    const appStateRef = useRef(AppState.currentState);

    const clearAutoRetryTimers = useCallback(() => {
        if (pollTimerRef.current) {
            clearTimeout(pollTimerRef.current);
            pollTimerRef.current = null;
        }
        if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
        }
        setRetryInSeconds(0);
    }, []);

    const transitionTo = useCallback(
        (nextStatus, nextServerCode = 0) => {
            const prevStatus = statusRef.current;
            statusRef.current = nextStatus;
            setStatus(nextStatus);

            if (nextStatus === 'server_down') {
                setServerStatusCode(nextServerCode);
                return;
            }

            if (nextStatus === 'online') {
                setServerStatusCode(0);
                retryAttemptRef.current = 0;
                clearAutoRetryTimers();

                if (prevStatus === 'no_internet' || prevStatus === 'server_down') {
                    console.log(`[NetworkContext] Recovered (${prevStatus} -> online). Syncing queue & refreshing...`);
                    flushOfflineQueue();
                    setReconnectCount((c) => c + 1);
                }
            } else if (nextStatus === 'no_internet') {
                setServerStatusCode(0);
                clearAutoRetryTimers();
            }
        },
        [clearAutoRetryTimers]
    );

    const checkConnectivity = useCallback(
        async ({ manual = false } = {}) => {
            if (checkInFlightRef.current && !manual) {
                return checkInFlightRef.current;
            }

            const run = (async () => {
                try {
                    const netState = await NetInfo.fetch();
                    const internetOn = Boolean(
                        netState.isConnected && netState.isInternetReachable !== false
                    );
                    setIsInternetReachable(internetOn);

                    if (!internetOn) {
                        transitionTo('no_internet', 0);
                        return {
                            status: 'no_internet',
                            isConnected: false,
                            isServerReachable: false,
                        };
                    }

                    const health = await checkServerHealth();
                    if (!health.reachable) {
                        transitionTo('server_down', health.statusCode || 0);
                        return {
                            status: 'server_down',
                            isConnected: true,
                            isServerReachable: false,
                        };
                    }

                    transitionTo('online', 0);
                    return {
                        status: 'online',
                        isConnected: true,
                        isServerReachable: true,
                    };
                } catch (error) {
                    console.error('[NetworkContext] checkConnectivity error:', error);
                    transitionTo('no_internet', 0);
                    return {
                        status: 'no_internet',
                        isConnected: false,
                        isServerReachable: false,
                    };
                } finally {
                    checkInFlightRef.current = null;
                }
            })();

            checkInFlightRef.current = run;
            return run;
        },
        [transitionTo]
    );

    const checkConnection = useCallback(async () => {
        const result = await checkConnectivity({ manual: true });
        return result.status === 'online';
    }, [checkConnectivity]);

    // Auto-retry backoff polling while server is down
    useEffect(() => {
        if (status !== 'server_down') {
            clearAutoRetryTimers();
            return;
        }

        const delaySec =
            RETRY_BACKOFF_SECONDS[
                Math.min(retryAttemptRef.current, RETRY_BACKOFF_SECONDS.length - 1)
            ];
        let remaining = delaySec;
        setRetryInSeconds(remaining);

        countdownTimerRef.current = setInterval(() => {
            remaining -= 1;
            setRetryInSeconds(remaining > 0 ? remaining : 0);
        }, 1000);

        pollTimerRef.current = setTimeout(() => {
            retryAttemptRef.current += 1;
            checkConnectivity();
        }, delaySec * 1000);

        return () => {
            clearAutoRetryTimers();
        };
    }, [status, serverStatusCode, checkConnectivity, clearAutoRetryTimers]);

    useEffect(() => {
        const unsubscribeQueue = offlineQueueManager.subscribe((count) => {
            setQueueCount(count);
        });

        const handleEvent = (event) => {
            if (event.type === 'SERVER_UP') {
                if (statusRef.current !== 'online') {
                    transitionTo('online', 0);
                }
                return;
            }

            if (event.type === 'SERVER_DOWN') {
                // Only escalate if device actually has internet; otherwise mark no_internet
                NetInfo.fetch()
                    .then((netState) => {
                        const internetOn = Boolean(
                            netState.isConnected && netState.isInternetReachable !== false
                        );
                        if (!internetOn) {
                            transitionTo('no_internet', 0);
                        } else {
                            transitionTo('server_down', event.statusCode || 0);
                        }
                    })
                    .catch(() => {
                        transitionTo('server_down', event.statusCode || 0);
                    });
                return;
            }

            if (event.type === 'NETWORK_ERROR') {
                checkConnectivity();
            }
        };
        eventListeners.add(handleEvent);

        // Native OS NetInfo listener (WiFi, Cellular, Reachability)
        const unsubscribeNetInfo = NetInfo.addEventListener((netState) => {
            const internetOn = Boolean(
                netState.isConnected && netState.isInternetReachable !== false
            );
            setIsInternetReachable(internetOn);

            if (!internetOn) {
                transitionTo('no_internet', 0);
            } else if (statusRef.current === 'no_internet') {
                // Internet just came back — verify server before letting user in!
                checkConnectivity();
            }
        });

        // Re-verify on app returning to foreground if not currently online
        const appStateSub = AppState.addEventListener('change', (nextAppState) => {
            const prevAppState = appStateRef.current;
            appStateRef.current = nextAppState;
            if (
                prevAppState?.match(/inactive|background/) &&
                nextAppState === 'active' &&
                statusRef.current !== 'online'
            ) {
                checkConnectivity();
            }
        });

        // Initial check on mount (Splash waits for this)
        checkConnectivity();

        return () => {
            eventListeners.delete(handleEvent);
            unsubscribeNetInfo();
            unsubscribeQueue();
            appStateSub.remove();
            clearAutoRetryTimers();
        };
    }, [checkConnectivity, transitionTo, clearAutoRetryTimers]);

    const isConnected = status !== 'no_internet';
    const isServerReachable = status !== 'server_down';

    return (
        <NetworkContext.Provider
            value={{
                status,
                isConnected,
                isInternetReachable,
                isServerReachable,
                serverStatusCode,
                retryInSeconds,
                queueCount,
                reconnectCount,
                checkConnection,
                checkConnectivity,
            }}
        >
            {children}
        </NetworkContext.Provider>
    );
};

export const useNetwork = () => useContext(NetworkContext);
