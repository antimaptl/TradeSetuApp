import axiosInstance from '../../axiosInstance';

/**
 * Propose contract settlement
 * @param {Object} data - Propose settlement payload
 * @returns {Promise}
 */
export const proposeSettlementApi = async (data) => {
    return await axiosInstance.post('/contract-settlement/propose', data);
};

/**
 * Get all contract settlements
 * @returns {Promise}
 */
export const getSettlementRequestsApi = async () => {
    return await axiosInstance.get('/contract-settlement');
};

/**
 * Respond to a contract settlement (Accept/Counter)
 * @param {number|string} id - Settlement request ID
 * @param {Object} data - Payload containing { action: 'accept' } or { action: 'counter', commodities: [...] }
 * @returns {Promise}
 */
export const respondSettlementApi = async (id, data) => {
    return await axiosInstance.post(`/contract-settlement/${id}/respond`, data);
};

/**
 * Cancel a contract settlement
 * @param {number|string} id - Settlement request ID
 * @returns {Promise}
 */
export const cancelSettlementApi = async (id) => {
    return await axiosInstance.post(`/contract-settlement/${id}/cancel`);
};

