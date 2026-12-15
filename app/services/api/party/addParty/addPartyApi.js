import axiosInstance from '../../axiosInstance';
import { PARTY_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Party API endpoints
 */

/**
 * Search for party/entity
 * @param {String} searchQuery - Search query string
 * @returns {Promise} Response with array of matching entities
 */
export const searchPartyApi = (searchQuery) => {
  return axiosInstance.get(PARTY_ENDPOINTS.GET_PARTY_SEARCH, {
    params: { all: true, q: searchQuery }
  });
};

/**
 * Add new party
 * @param {Object} partyData - Party data to add
 * @returns {Promise} Response with created party
 */
export const addPartyApi = (partyData) => {
  return axiosInstance.post(PARTY_ENDPOINTS.POST_ADD_PARTY, partyData);
};
