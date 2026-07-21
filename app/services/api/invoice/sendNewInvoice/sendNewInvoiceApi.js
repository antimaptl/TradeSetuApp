import axiosInstance from '../../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Search contracts for sending invoice
 * @param {Object} searchParams - Search parameters (seller_name, buyer_name, commodity, contract_number, delivery_period_from, delivery_period_to, price)
 * @returns {Promise} API response with contract list
 */
export const searchContractsApi = async (searchParams) => {
  try {
    console.log('[API] searchContractsApi called with searchParams:', JSON.stringify(searchParams));

    const response = await axiosInstance.get(CONTRACT_ENDPOINTS.SEARCH, {
      params: searchParams
    });

    console.log('[API] searchContractsApi response.data:', JSON.stringify(response.data));
    return response.data;
  } catch (error) {
    console.error('Error searching contracts:', error);
    throw error.response?.data || error.message;
  }
};
