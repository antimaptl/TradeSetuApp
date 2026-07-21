import axiosInstance, { BASE_URL } from '../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../constants/apiEndpoints';

// Removed update/add/delete loading APIs as per request. Only keeping fetch/search.

/**
 * Fetch all contracts with invoices and loading details
 * @returns {Promise} API response
 */
export const fetchContractsWithLoadingApi = async () => {
  try {
    const response = await axiosInstance.get(CONTRACT_ENDPOINTS.GET_ALL_CONTRACTS_WITH_INVOICES_LOADING);
    return response.data;
  } catch (error) {
    console.error('Error fetching contracts with loading:', error);
    throw error.response?.data || error.message;
  }
};

/**
 * Fetch all contract loadings
 * @returns {Promise} API response
 */
export const fetchContractLoadingsApi = async () => {
  try {
    const response = await axiosInstance.get(CONTRACT_ENDPOINTS.GET_ALL_LOADINGS);
    return response.data;
  } catch (error) {
    console.error('Error fetching contract loadings:', error);
    throw error.response?.data || error.message;
  }
};

/**
 * Search contracts with query parameters
 * @param {Object} params - Search parameters
 * @returns {Promise} API response
 */
export const searchContractsApi = async (params) => {
  try {
    const response = await axiosInstance.get(CONTRACT_ENDPOINTS.SEARCH, { params });
    return response.data;
  } catch (error) {
    console.error('Error searching contracts:', error);
    throw error.response?.data || error.message;
  }
};

/**
 * Create contract loading (with vehicle changes)
 * @param {FormData} formData - Contract loading data
 * @returns {Promise} API response
 */
export const createContractLoadingApi = async (loadingData) => {
  try {
    console.log('[API] Creating Contract Loading (JSON)...');
    const cleanBaseUrl = BASE_URL.replace(/\/$/, '');
    const fullUrl = `${cleanBaseUrl}${CONTRACT_ENDPOINTS.POST_ADD_CONTRACT_LOADING}`;
    console.log('[API] Full Endpoint:', fullUrl);
    console.log('[API] Payload:', JSON.stringify(loadingData));

    // Send as JSON. axiosInstance defaults to application/json.
    const response = await axiosInstance.post(fullUrl, loadingData);

    console.log('[API] Success Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('[API] Error creating contract loading:', error);
    if (error.response) {
      console.error('[API] Error Data:', error.response.data);
      console.error('[API] Error Status:', error.response.status);
      console.error('[API] Error Headers:', error.response.headers);
    } else if (error.request) {
      console.error('[API] No response received:', error.request);
    } else {
      console.error('[API] Error Message:', error.message);
      if (error.toJSON) {
        console.error('[API] Error Details (JSON):', JSON.stringify(error.toJSON(), null, 2));
      }
    }
    throw error.response?.data || error.message;
  }
};

/**
 * Update contract loading (PUT)
 * @param {string|number} id - Loading ID
 * @param {Object} loadingData - Data to update (JSON)
 * @returns {Promise} API response
 */
export const updateContractLoadingApi = async (id, loadingData) => {
  try {
    console.log(`[API] Updating Contract Loading ID: ${id} (JSON)...`);
    const cleanBaseUrl = BASE_URL.replace(/\/$/, '');
    // Construct URL: /contract-loading/{id}
    const fullUrl = `${cleanBaseUrl}${CONTRACT_ENDPOINTS.PUT_UPDATE_CONTRACT_LOADING(id)}`;
    console.log('[API] Full Endpoint:', fullUrl);
    console.log('[API] Payload:', JSON.stringify(loadingData));

    const response = await axiosInstance.put(fullUrl, loadingData);

    console.log('[API] Success Response:', response.data);
    return response.data;
  } catch (error) {
    console.error(`[API] Error updating contract loading ${id}:`, error);
    if (error.response) {
      console.error('[API] Error Data:', error.response.data);
      console.error('[API] Error Status:', error.response.status);
    }
    throw error.response?.data || error.message;
  }
};

/**
 * Add vehicle change (POST)
 * @param {string|number} id - Loading ID
 * @param {Object} changeData - Vehicle change data (JSON)
 * @returns {Promise} API response
 */
export const addVehicleChangeApi = async (id, changeData) => {
  try {
    console.log(`[API] Adding Vehicle Change for Loading ID: ${id} (JSON)...`);
    const cleanBaseUrl = BASE_URL.replace(/\/$/, '');
    // Construct URL: /contract-loading/{id}/vehicle-change
    const fullUrl = `${cleanBaseUrl}${CONTRACT_ENDPOINTS.ADD_VEHICLE_CHANGE(id)}`;
    console.log('[API] Full Endpoint:', fullUrl);
    console.log('[API] Payload:', JSON.stringify(changeData));

    const response = await axiosInstance.post(fullUrl, changeData);

    console.log('[API] Success Response:', response.data);
    return response.data;
  } catch (error) {
    console.error(`[API] Error adding vehicle change ${id}:`, error);
    if (error.response) {
      console.error('[API] Error Data:', error.response.data);
      console.error('[API] Error Status:', error.response.status);
    }
    throw error.response?.data || error.message;
  }
};
