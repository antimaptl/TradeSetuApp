import axiosInstance from '../../axiosInstance';
import { COMPANY_USER_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * All User API endpoints
 */

/**
 * Get all company users
 * @returns {Promise} Response with array of users
 */
export const getAllUsersApi = () => {
  return axiosInstance.get(COMPANY_USER_ENDPOINTS.GET_COMPANY_USERS);
};

/**
 * Update company user
 * @param {Object} userData - Updated user data
 * @returns {Promise} Response with updated user
 */
export const updateUserApi = (userData) => {
  const { id } = userData;
  return axiosInstance.put(COMPANY_USER_ENDPOINTS.UPDATE_COMPANY_USER(id), userData);
};

/**
 * Delete company user
 * @param {String} id - User ID
 * @returns {Promise} Response confirming deletion
 */
export const deleteUserApi = (id) => {
  return axiosInstance.delete(COMPANY_USER_ENDPOINTS.DELETE_COMPANY_USER(id));
};
