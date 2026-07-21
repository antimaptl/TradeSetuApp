import axios from "axios";
import authService from "../services/authService";

// Use API base URL from environment variable (e.g. REACT_APP_API_BASE_URL)
const API_URL = process.env.REACT_APP_API_BASE_URL_DEV || process.env.REACT_APP_API_BASE_URL_PROD || "";

const axiosApi = axios.create({
  baseURL: API_URL,
  withCredentials: true, // IMPORTANT: Send cookies with every request
});

// Public endpoints that don't need authentication
const publicEndpoints = ['/auth/login', '/auth/register', '/auth/company/register'];

// Check if endpoint is public
const isPublicEndpoint = (url) => {
  return publicEndpoints.some(endpoint => url?.includes(endpoint));
};

// Attach Authorization header from authService (in-memory token)
axiosApi.interceptors.request.use(
  async (config) => {
    try {
      // Skip auth headers for public endpoints
      if (!isPublicEndpoint(config.url)) {
        const token = authService.getAccessToken();
        const sessionId = authService.getSessionId();
        
        if (token) {
          config.headers["Authorization"] = `Bearer ${token}`;
        }
        if (sessionId) {
          config.headers["X-Session-ID"] = sessionId;
        }
      }
      
      // IMPORTANT: For FormData, don't set Content-Type - let axios set it with boundary
      if (config.data instanceof FormData) {
        // Remove Content-Type if it was set, so axios can auto-set it with boundary
        delete config.headers["Content-Type"];
      }
    } catch (e) {
      console.error("Error in request interceptor:", e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for automatic token refresh
axiosApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Don't attempt refresh for these endpoints
    const isRefreshTokenRequest = originalRequest.url?.includes('/auth/refresh-token');
    const isLoginRequest = originalRequest.url?.includes('/auth/login');
    const isPublicRequest = isPublicEndpoint(originalRequest.url);

    // Check if error is 401 (token expired)
    const isTokenError = error.response?.status === 401;

    // If token expired and not already retrying, attempt refresh
    if (isTokenError && !originalRequest._retry && !isRefreshTokenRequest && !isLoginRequest && !isPublicRequest) {
      originalRequest._retry = true;

      try {
        // Use authService to refresh token (uses HttpOnly cookie)
        const newAccessToken = await authService.refreshAccessToken();
        
        if (newAccessToken) {
          // Update headers with new token
          originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
          originalRequest.headers["X-Session-ID"] = authService.getSessionId();
          
          // Retry the original request
          return axiosApi(originalRequest);
        }
      } catch (refreshError) {
        console.error("Token refresh failed:", refreshError);
        
        // Refresh failed - clear everything and redirect
        authService.handleAuthenticationFailure();
        window.location.href = "/login";
        
        return Promise.reject(refreshError);
      }
    }

    // If it's a 401 on refresh-token or login endpoint, clear and redirect
    if (isTokenError && (isRefreshTokenRequest || isLoginRequest)) {
      authService.handleAuthenticationFailure();
      
      if (!isLoginRequest) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export { axiosApi };

export async function get(url, config = {}) {
  return await axiosApi
    .get(url, { ...config })
    .then((response) => response.data);
}

export async function post(url, data, config = {}) {
  return axiosApi
    .post(url, { ...data }, { ...config })
    .then((response) => response.data);
}

export async function put(url, data, config = {}) {
  return axiosApi
    .put(url, { ...data }, { ...config })
    .then((response) => response.data);
}

export async function del(url, config = {}) {
  return await axiosApi
    .delete(url, { ...config })
    .then((response) => response.data);
}

// Special post function that doesn't spread data (preserves nested arrays)
export async function postWithoutSpread(url, data, config = {}) {
  // If data is FormData, don't pass any config at all
  // This allows axios to auto-set Content-Type with boundary
  // The request interceptor will add auth headers
  if (data instanceof FormData) {
    return axiosApi
      .post(url, data) // No config at all - axios will auto-set Content-Type
      .then((response) => response.data);
  }
  
  // For non-FormData, use normal config
  return axiosApi
    .post(url, data, { ...config, headers: config.headers })
    .then((response) => response.data);
}

