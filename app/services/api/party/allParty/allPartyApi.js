import axiosInstance from '../../axiosInstance';
import { PARTY_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Party API endpoints
 */

/**
 * Get all parties
 * @param {String|Object} [statusOrParams] - Status string or query params object (e.g. { status: 'active', register_type: 'Broker' })
 * @returns {Promise} Response with array of all parties
 */
export const getAllPartiesApi = (statusOrParams) => {
  if (statusOrParams === 'incoming') {
    return axiosInstance.get('/party/pending');
  }
  
  let params = {};
  if (statusOrParams && typeof statusOrParams === 'object') {
    params = { ...statusOrParams };
  } else if (statusOrParams && statusOrParams !== 'all') {
    if (statusOrParams === 'send_requests') {
      params.status = 'pending_verification';
    } else {
      params.status = statusOrParams;
    }
  }
  
  console.log('[PARTY API] GET', PARTY_ENDPOINTS.GET_ALL_PARTIES, 'Params:', JSON.stringify(params));
  return axiosInstance.get(PARTY_ENDPOINTS.GET_ALL_PARTIES, { params });
};

/**
 * Update party
 * @param {String} id - Party ID
 * @param {Object} partyData - Updated party data
 * @returns {Promise} Response with updated party
 */
export const updatePartyApi = (id, partyData) => {
  return axiosInstance.put(`/party/${id}`, partyData);
};

/**
 * Delete party
 * @param {String} id - Party ID
 * @returns {Promise} Response confirming deletion
 */
export const deletePartyApi = (id) => {
  return axiosInstance.delete(`/party/${id}`);
};

/**
 * Approve party request
 * @param {String} id - Party ID
 * @returns {Promise}
 */
export const approvePartyApi = (id) => {
  return axiosInstance.put(`/party/${id}/approve`);
};

/**
 * Reject party request
 * @param {String} id - Party ID
 * @returns {Promise}
 */
export const rejectPartyApi = (id) => {
  return axiosInstance.put(`/party/${id}/reject`);
};
