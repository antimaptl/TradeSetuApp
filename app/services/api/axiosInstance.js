import axios from 'axios';
import { Alert } from 'react-native';
import { tokenStorage } from '../storage/tokenStorage';
import { API_CONFIG, AUTH_ENDPOINTS } from '../../constants/apiEndpoints';
import { normalizeError } from '../../helpers/errorHelper';
import { notifyNetworkError, notifyServerDown, notifyServerUp } from '../../context/NetworkContext';
import { SERVER_DOWN_STATUS_CODES } from './serverHealth';
import offlineQueueManager from './offlineQueueManager';

// Base API URL
const BASE_URL = __DEV__
  ? API_CONFIG.DEV_BASE_URL
  : API_CONFIG.PROD_BASE_URL;

// Helper to join URL correctly and avoid double slashes
const joinUrl = (base, path) => {
  const url = `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
  // Replace double slashes (excluding protocol ://) with a single slash
  return url.replace(/([^:]\/)\/+/g, "$1");
};

// Create axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    // We removed the default 'Content-Type': 'application/json' here.
    // Axios will automatically set it based on the request body (FormData vs Object).
  },
  withCredentials: true,
});

// Flag to prevent multiple refresh token requests
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

/**
 * Request Interceptor
 * Adds authorization token to requests
 */
axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await tokenStorage.getToken();
    const sessionId = await tokenStorage.getSessionId();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (sessionId) {
      config.headers['X-Session-ID'] = sessionId;
    }

    // React Native specific: FormData validation
    const isFormData = config.data instanceof FormData ||
      (config.data && typeof config.data === 'object' && (config.data._parts || config.data instanceof FormData));

    if (isFormData) {
      console.log(">>> Axios Interceptor: Detected FormData/Multipart request");
      if (config.headers && typeof config.headers.delete === 'function') {
        config.headers.delete('Content-Type');
        config.headers.delete('content-type');
      } else if (config.headers) {
        delete config.headers['Content-Type'];
        delete config.headers['content-type'];
      }
    } else if (config.data) {
      const hasContentType = (config.headers && typeof config.headers.has === 'function')
        ? (config.headers.has('Content-Type') || config.headers.has('content-type'))
        : (config.headers && (config.headers['Content-Type'] || config.headers['content-type']));
        
      if (!hasContentType && config.headers) {
        if (typeof config.headers.set === 'function') {
          config.headers.set('Content-Type', 'application/json');
        } else {
          config.headers['Content-Type'] = 'application/json';
        }
      }
    }

    const queryString = config.params && typeof config.params === 'object' && Object.keys(config.params).length > 0
      ? `?${Object.entries(config.params)
          .filter(([, value]) => value !== undefined && value !== null)
          .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
          .join('&')}`
      : '';
    const fullUrl = `${config.baseURL || ''}${config.url}${queryString}`;
    console.log(`[AXIOS REQUEST] ${config.method.toUpperCase()} ${fullUrl}`);
    console.log(`[AXIOS HEADERS]`, JSON.stringify(config.headers));
    console.log(`[AXIOS DATA]`, JSON.stringify(config.data));
    // Alert.alert(
    //   "API Outgoing Call",
    //   `Method: ${config.method.toUpperCase()}\nURL: ${fullUrl}\nHeaders: ${JSON.stringify(config.headers || {})}\nPayload: ${JSON.stringify(config.data || {})}`
    // );

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles token refresh on 401 errors
 */
axiosInstance.interceptors.response.use(
  (response) => {
    console.log(`[AXIOS RESPONSE SUCCESS] ${response.config.method.toUpperCase()} ${response.config.url} Status: ${response.status}`);
    notifyServerUp();
    return response;
  },
  async (error) => {
    const rawStatus = error.response?.status;
    console.error(`[AXIOS RESPONSE ERROR] ${error.config?.method?.toUpperCase()} ${error.config?.url} Status: ${rawStatus} Message: ${error.message}`);
    if (error.response?.data) {
      console.error(`[AXIOS RESPONSE ERROR DATA]`, JSON.stringify(error.response.data));
    }

    // List of auth endpoints that should NEVER trigger a token refresh or offline queue.
    const AUTH_SKIP_REFRESH_PATHS = [
      AUTH_ENDPOINTS.LOGIN,
      AUTH_ENDPOINTS.REGISTER,
      AUTH_ENDPOINTS.LOGOUT,
      AUTH_ENDPOINTS.REFRESH_TOKEN,
    ];
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint = AUTH_SKIP_REFRESH_PATHS.some(path =>
      requestUrl.includes(path)
    );

    // Properly distinguish Server Down (502/503/504) vs Network/Timeout vs live HTTP errors
    const isGatewayDown = SERVER_DOWN_STATUS_CODES.includes(rawStatus);
    const isNetworkError =
      !error.response &&
      (error.message === 'Network Error' ||
        error.code === 'ECONNABORTED' ||
        Boolean(error.message?.toLowerCase().includes('timeout')));

    if (isGatewayDown) {
      notifyServerDown(rawStatus);
      if (error.config && !error.config.skipOfflineQueue && !isAuthEndpoint) {
        offlineQueueManager.enqueueRequest(error.config);
      }
    } else if (isNetworkError) {
      notifyNetworkError();
      if (error.config && !error.config.skipOfflineQueue && !isAuthEndpoint) {
        offlineQueueManager.enqueueRequest(error.config);
      }
    } else if (error.response) {
      // Backend responded (400/401/403/404/422/500) -> server is alive
      notifyServerUp();
    }

    // Intercept and normalize the error to make it user-friendly
    const normalizedError = normalizeError(error);
    const originalRequest = normalizedError.config;

    // If error is not 401, request was already retried, or it's an auth endpoint → reject immediately
    if (normalizedError.response?.status !== 401 || originalRequest._retry || isAuthEndpoint) {
      return Promise.reject(normalizedError);
    }

    // If already refreshing, queue this request
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosInstance(originalRequest);
        })
        .catch(err => {
          return Promise.reject(normalizeError(err));
        });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      // Attempt to refresh token
      const refreshUrl = joinUrl(BASE_URL, AUTH_ENDPOINTS.REFRESH_TOKEN);
      console.log(">>> Attempting token refresh at:", refreshUrl);

      const response = await axios.post(
        refreshUrl,
        {},
        {
          withCredentials: true, // Send refresh token cookie
        }
      );

      console.log("<<< Refresh Token Response:", response.data);

      const { accessToken, sessionId } = response.data;

      // Save new tokens
      await tokenStorage.saveToken(accessToken);
      await tokenStorage.saveSessionId(sessionId);

      // Update failed requests with new token
      processQueue(null, accessToken);

      // Retry original request with new token
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      const refreshStatus = refreshError.response?.status;
      console.error("!!! Refresh Token Error:", refreshError.response?.data || refreshError.message);
      
      // Normalize the refresh token error
      const normalizedRefreshError = normalizeError(refreshError);
      processQueue(normalizedRefreshError, null);

      // Only clear saved auth tokens on a genuine auth rejection (401/403).
      // Never wipe valid sessions just because the network dropped or server restarted.
      if (refreshStatus === 401 || refreshStatus === 403) {
        await tokenStorage.clearAll();
      } else if (SERVER_DOWN_STATUS_CODES.includes(refreshStatus)) {
        notifyServerDown(refreshStatus);
      } else if (!refreshError.response) {
        notifyNetworkError();
      }

      return Promise.reject(normalizedRefreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosInstance;
export { BASE_URL };
