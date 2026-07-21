import axiosInstance from '../../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Cancel contract
 * @param {String} id - Contract ID
 * @param {Object} data - Cancellation data
 * @returns {Promise} Response confirming cancellation
 */
export const cancelContractApi = (payload) => {
    return axiosInstance.post('/contract-cancellation/request', payload);
};
