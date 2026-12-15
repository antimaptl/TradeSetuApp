import axiosInstance from '../../axiosInstance';
import { COMPANY_USER_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Add User API
 */

/**
 * Add new company user
 * @param {Object} userData - { email, password, role, name, associated_entities }
 * @returns {Promise} Response with created user
 */
export const addUserApi = (userData) => {
  return axiosInstance.post(COMPANY_USER_ENDPOINTS.ADD_USER, userData);
};
