import axiosInstance from '../../../../services/api/axiosInstance';
import { INVOICE_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * API call to update/amend an invoice
 * @param {string} invoiceId - The ID of the invoice to update
 * @param {Object} invoiceData - The updated invoice data
 * @returns {Promise} - Axios response
 */
export const amendInvoiceApi = async (invoiceId, invoiceData) => {
    try {
        const response = await axiosInstance.put(INVOICE_ENDPOINTS.UPDATE(invoiceId), invoiceData);
        return response.data;
    } catch (error) {
        throw error;
    }
};
