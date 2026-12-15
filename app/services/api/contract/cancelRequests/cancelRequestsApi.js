import axiosInstance from '../../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Get all pending cancel requests
 * @returns {Promise} Response with cancellations list
 */
export const getCancelRequestsApi = () => {
    return axiosInstance.get(CONTRACT_ENDPOINTS.GET_CANCEL_REQUESTS);
};
