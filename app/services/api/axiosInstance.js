import axios from 'axios';
import { Alert } from 'react-native';
import { tokenStorage } from '../storage/tokenStorage';
import { API_CONFIG, AUTH_ENDPOINTS } from '../../constants/apiEndpoints';
import { normalizeError } from '../../helpers/errorHelper';
import { notifyOffline } from '../../context/NetworkContext';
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

    const fullUrl = `${config.baseURL || ''}${config.url}`;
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
    return response;
  },
  async (error) => {
    console.error(`[AXIOS RESPONSE ERROR] ${error.config?.method?.toUpperCase()} ${error.config?.url} Status: ${error.response?.status} Message: ${error.message}`);
    if (error.response?.data) {
      console.error(`[AXIOS RESPONSE ERROR DATA]`, JSON.stringify(error.response.data));
    }

    // Trigger offline UI immediately if we get a network error
    const isNetworkError = !error.response && (error.message === 'Network Error' || error.code === 'ECONNABORTED');
    if (isNetworkError) {
      notifyOffline();
      if (error.config && !error.config.skipOfflineQueue) {
        offlineQueueManager.enqueueRequest(error.config);
      }
    }

    // Alert details to the mobile screen directly
    // Alert.alert(
    //   "API Call Failed",
    //   `Endpoint: ${error.config?.url || 'N/A'}\nStatus: ${error.response?.status || 'No Response'}\nMessage: ${error.message}\nDetails: ${JSON.stringify(error.response?.data || {})}`
    // );

    // Intercept and normalize the error to make it user-friendly
    const normalizedError = normalizeError(error);
    const originalRequest = normalizedError.config;

    // List of auth endpoints that should NEVER trigger a token refresh.
    // A 401 from login/register means bad credentials, not an expired session.
    const AUTH_SKIP_REFRESH_PATHS = [
      AUTH_ENDPOINTS.LOGIN,
      AUTH_ENDPOINTS.REGISTER,
      AUTH_ENDPOINTS.LOGOUT,
      AUTH_ENDPOINTS.REFRESH_TOKEN,
    ];
    const requestUrl = originalRequest?.url || '';
    const isAuthEndpoint = AUTH_SKIP_REFRESH_PATHS.some(path =>
      requestUrl.includes(path)
    );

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
      console.error("!!! Refresh Token Error:", refreshError.response?.data || refreshError.message);
      
      // Normalize the refresh token error
      const normalizedRefreshError = normalizeError(refreshError);
      
      // Refresh failed - clear tokens and redirect to login
      processQueue(normalizedRefreshError, null);
      await tokenStorage.clearAll();

      // You can dispatch a logout action here if needed
      // store.dispatch(logout());

      return Promise.reject(normalizedRefreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosInstance;
export { BASE_URL };
