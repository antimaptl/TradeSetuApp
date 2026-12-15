import axiosInstance from '../../axiosInstance';
import { INVOICE_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Cancel/Delete an invoice
 * @param {string|number} invoiceId - Invoice ID
 * @returns {Promise} API response
 */
export const cancelInvoiceApi = async (invoiceId) => {
  try {
    const response = await axiosInstance.delete(INVOICE_ENDPOINTS.DELETE(invoiceId));
    return response.data;
  } catch (error) {
    console.error('Error canceling invoice:', error);
    throw error.response?.data || error.message;
  }
};
