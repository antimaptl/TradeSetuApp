import axiosInstance from '../../axiosInstance';
import { INVOICE_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Send/Add new invoice
 * @param {Object} invoiceData - Invoice data to send
 * @returns {Promise} API response
 */
export const sendInvoiceApi = async (invoiceData) => {
  try {
    const response = await axiosInstance.post(INVOICE_ENDPOINTS.POST_ADD_INVOICE, invoiceData);
    return response.data;
  } catch (error) {
    console.error('Error sending invoice:', error);
    throw error.response?.data || error.message;
  }
};
