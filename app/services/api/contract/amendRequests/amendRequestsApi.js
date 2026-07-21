import axiosInstance from '../../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Get all pending amend requests
 * @returns {Promise} Response with amendments list
 */
export const getAmendRequestsApi = () => {
    return axiosInstance.get(CONTRACT_ENDPOINTS.GET_AMEND_REQUESTS);
};
