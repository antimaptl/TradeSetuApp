import axiosInstance from './axiosInstance';
import { AUTH_ENDPOINTS } from '../../constants/apiEndpoints';

/**
 * Authentication API endpoints
 */

/**
 * Register new company account
 * @param {Object} data - { name, email, password }
 * @returns {Promise} Response with accessToken, sessionId, and user data
 */
export const registerApi = (data) => {
  return axiosInstance.post(AUTH_ENDPOINTS.REGISTER, data);
};

/**
 * Login with email and password
 * @param {Object} credentials - { email, password }
 * @returns {Promise} Response with accessToken, sessionId, and user data
 */
export const loginApi = (credentials) => {
  return axiosInstance.post(AUTH_ENDPOINTS.LOGIN, credentials);
};

/**
 * Refresh access token using refresh token from HttpOnly cookie
 * @returns {Promise} Response with new accessToken and sessionId
 */
export const refreshTokenApi = () => {
  return axiosInstance.post(AUTH_ENDPOINTS.REFRESH_TOKEN);
};

/**
 * Logout current session
 * @returns {Promise} Response confirming logout
 */
export const logoutApi = () => {
  return axiosInstance.post(AUTH_ENDPOINTS.LOGOUT);
};

/**
 * Get all active sessions for current user
 * @returns {Promise} Response with array of sessions
 */
export const getSessionsApi = () => {
  return axiosInstance.get(AUTH_ENDPOINTS.SESSIONS);
};

/**
 * Revoke all active sessions for current user
 * @returns {Promise} Response confirming all sessions revoked
 */
export const revokeAllSessionsApi = () => {
  return axiosInstance.post(AUTH_ENDPOINTS.REVOKE_ALL_SESSIONS);
};
