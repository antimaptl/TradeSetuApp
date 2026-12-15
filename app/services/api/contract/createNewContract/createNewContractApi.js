import axiosInstance from '../../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Get users by entity IDs for representatives
 * @param {number} entityId - Entity ID
 * @returns {Promise}
 */
export const getUsersByEntityIdsApi = async (entityId) => {
  return await axiosInstance.get(`${CONTRACT_ENDPOINTS.GET_USERS_BY_ENTITY_IDS}?entity_ids=${entityId}`);
};

/**
 * Create a new contract
 * @param {Object} contractData - Contract data
 * @returns {Promise}
 */
export const createContractApi = async (contractData) => {
  return await axiosInstance.post(CONTRACT_ENDPOINTS.CREATE, contractData);
};
