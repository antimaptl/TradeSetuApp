import axiosInstance from './axiosInstance';

/**
 * User API endpoints
 */

// API Endpoints
export const USER_ENDPOINTS = {
  PROFILE: '/user/profile',
  UPDATE_PROFILE: '/user/profile',
  CHANGE_PASSWORD: '/user/change-password',
  USERS: '/user/users',
};

/**
 * Get current user profile
 * @returns {Promise} Response with user data
 */
export const getUserProfileApi = () => {
  return axiosInstance.get(USER_ENDPOINTS.PROFILE);
};

/**
 * Update user profile
 * @param {Object} userData - User data to update
 * @returns {Promise} Response with updated user data
 */
export const updateUserProfileApi = (userData) => {
  return axiosInstance.put(USER_ENDPOINTS.UPDATE_PROFILE, userData);
};

/**
 * Change user password
 * @param {Object} passwordData - { oldPassword, newPassword }
 * @returns {Promise} Response confirming password change
 */
export const changePasswordApi = (passwordData) => {
  return axiosInstance.post(USER_ENDPOINTS.CHANGE_PASSWORD, passwordData);
};

/**
 * Get all users (admin only)
 * @returns {Promise} Response with array of users
 */
export const getAllUsersApi = () => {
  return axiosInstance.get(USER_ENDPOINTS.USERS);
};
