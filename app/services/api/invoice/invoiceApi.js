import axiosInstance from '../axiosInstance';
import { INVOICE_ENDPOINTS } from '../../../constants/apiEndpoints';

/**
 * Invoice API endpoints
 */

/**
 * Create a new invoice
 * @param {Object} data - Invoice data
 * @returns {Promise} Response with created invoice
 */
export const addInvoiceApi = (data) => {
    return axiosInstance.post(INVOICE_ENDPOINTS.CREATE, data);
};

/**
 * Get all invoices
 * @returns {Promise} Response with array of all invoices
 */
export const getAllInvoicesApi = () => {
    return axiosInstance.get(INVOICE_ENDPOINTS.ALL);
};

/**
 * Get invoice by ID
 * @param {String|Number} id - Invoice ID
 * @returns {Promise} Response with invoice details
 */
export const getInvoiceByIdApi = (id) => {
    return axiosInstance.get(INVOICE_ENDPOINTS.BY_ID(id));
};

/**
 * Update invoice
 * @param {String|Number} id - Invoice ID
 * @param {Object} data - Updated invoice data
 * @returns {Promise} Response with updated invoice
 */
export const updateInvoiceApi = (id, data) => {
    return axiosInstance.put(INVOICE_ENDPOINTS.UPDATE(id), data);
};

/**
 * Delete invoice
 * @param {String|Number} id - Invoice ID
 * @returns {Promise} Response confirming deletion
 */
export const deleteInvoiceApi = (id) => {
    return axiosInstance.delete(INVOICE_ENDPOINTS.DELETE(id));
};

/**
 * Search invoices
 * @param {Object} params - Search parameters
 * @returns {Promise} Response with matching invoices
 */
export const searchInvoiceApi = (params) => {
    return axiosInstance.get(INVOICE_ENDPOINTS.SEARCH, { params });
};
