import axiosInstance from '../../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Get contract details with invoices
 * @param {string} contractId - Contract ID
 * @returns {Promise} API response with contract details including invoices
 */
export const getContractDetailsWithInvoicesApi = async (contractId) => {
  try {
    // Use the GET_ALL_CONTRACTS_WITH_INVOICES endpoint
    const response = await axiosInstance.get(CONTRACT_ENDPOINTS.GET_ALL_CONTRACTS_WITH_INVOICES);
    const allContracts = response.data?.data || response.data || [];
    
    // Find the specific contract by ID
    const contract = allContracts.find(c => c.id === parseInt(contractId) || c.id === contractId);
    
    if (!contract) {
      throw new Error(`Contract with ID ${contractId} not found`);
    }
    
    return contract;
  } catch (error) {
    console.error('Error fetching contract details with invoices:', error);
    throw error.response?.data || error.message;
  }
};

/**
 * Get all contracts with invoices
 * @returns {Promise} API response with all contracts including invoices
 */
export const getAllContractsWithInvoicesApi = async () => {
  try {
    const response = await axiosInstance.get(CONTRACT_ENDPOINTS.GET_ALL_CONTRACTS_WITH_INVOICES);
    return response.data;
  } catch (error) {
    console.error('Error fetching all contracts with invoices:', error);
    throw error.response?.data || error.message;
  }
};
