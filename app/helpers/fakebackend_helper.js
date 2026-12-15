import {
    addContractUnloadingApi,
    addPreUnloadingDetailApi
} from "../services/api/LoadingAndUnloading/unloadingApi";

/**
 * Helper for creating contract unloading record
 * @param {Object} payload 
 */
export const postJwtCreateContractUnloading = async (payload) => {
    try {
        const response = await addContractUnloadingApi(payload);
        return response;
    } catch (error) {
        throw error;
    }
};

/**
 * Helper for submitting pre-unloading details
 * @param {string} unloadingId 
 * @param {FormData} preUnloadingData 
 */
export const postJwtSubmitPreUnloading = async (unloadingId, preUnloadingData) => {
    try {
        const response = await addPreUnloadingDetailApi(unloadingId, preUnloadingData);
        return response;
    } catch (error) {
        throw error;
    }
};
