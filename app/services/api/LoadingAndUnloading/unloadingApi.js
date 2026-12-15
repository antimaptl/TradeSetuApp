import axiosInstance, { BASE_URL } from '../axiosInstance';
import { CONTRACT_UNLOADING_ENDPOINTS } from '../../../constants/apiEndpoints';

/**
 * Helper to create FormData from object
 */
const createFormData = (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
        const value = data[key];
        if (Array.isArray(value)) {
            value.forEach((item) => {
                formData.append(key, item);
            });
        } else if (value !== null && value !== undefined) {
            formData.append(key, value);
        }
    });
    return formData;
};

/**
 * Add Contract Unloading (Main Record)
 * @param {Object} data - Unloading data (JSON)
 */
export const addContractUnloadingApi = async (data) => {
    console.log(">>> API REQUEST: addContractUnloadingApi");
    console.log("URL:", CONTRACT_UNLOADING_ENDPOINTS.ADD_UNLOADING);
    console.log("Payload:", JSON.stringify(data, null, 2));
    try {
        const response = await axiosInstance.post(CONTRACT_UNLOADING_ENDPOINTS.ADD_UNLOADING, data);
        console.log("<<< API RESPONSE (Add Unloading):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Add Unloading):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        console.log("- Config Headers:", error.config?.headers);
        throw error.response?.data || error.message;
    }
};

/**
 * Add Pre-Unloading Details
 * @param {string} id - Contract Unloading ID
 * @param {FormData} data - Form Data with files
 */
export const addPreUnloadingDetailApi = async (id, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.ADD_PRE_UNLOADING(id);
    console.log(">>> API REQUEST: addPreUnloadingDetailApi");
    console.log("URL:", url);
    if (data && data._parts) {
        console.log("Payload (FormData):", data._parts);
    } else {
        console.log("Payload (JSON):", JSON.stringify(data, null, 2));
    }

    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Pre-Unloading):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Pre-Unloading):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        console.log("- Config Headers:", error.config?.headers);
        throw error.response?.data || error.message;
    }
};

/**
 * Add Interim Quality Report
 * @param {string} id - Contract Unloading ID
 * @param {Object|FormData} data - Payload data or FormData with files
 */
export const addInterimReportApi = async (id, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.ADD_INTERIM_REPORT(id);
    console.log(">>> API REQUEST: addInterimReportApi");
    console.log("URL:", url);
    if (data && data._parts) {
        console.log("Payload (FormData):", data._parts);
    } else {
        console.log("Payload (JSON):", JSON.stringify(data, null, 2));
    }
    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Interim):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Interim):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        throw error.response?.data || error.message;
    }
};

/**
 * Add Post-Unloading Details
 * @param {string} id - Contract Unloading ID
 * @param {Object|FormData} data - Payload data or FormData with files
 */
export const addPostUnloadingDetailApi = async (id, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.ADD_POST_UNLOADING(id);
    console.log(">>> API REQUEST: addPostUnloadingDetailApi");
    console.log("URL:", url);
    if (data && (data instanceof FormData || data._parts)) {
        console.log("Payload (FormData):", data._parts || "FormData object");
    } else {
        console.log("Payload (JSON):", JSON.stringify(data, null, 2));
    }
    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Post-Unloading):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Post-Unloading):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        console.log("- Config Headers:", error.config?.headers);
        throw error.response?.data || error.message;
    }
};

/**
 * Add Rejected Consignment
 * @param {string} id - Contract Unloading ID
 * @param {Object|FormData} data - Payload data or FormData with files
 */
export const addRejectedConsignmentApi = async (id, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.ADD_REJECTED_CONSIGNMENT(id);
    console.log(">>> API REQUEST: addRejectedConsignmentApi");
    console.log("URL:", url);
    if (data && data._parts) {
        console.log("Payload (FormData):", data._parts);
    } else {
        console.log("Payload (JSON):", JSON.stringify(data, null, 2));
    }
    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Rejection):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Rejection):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        throw error.response?.data || error.message;
    }
};

/**
 * Search Contract Loading records (e.g., by truck_no)
 * @param {Object} params - Search params { truck_no: '...' }
 */
export const searchLoadingApi = async (params) => {
    console.log(">>> API REQUEST: searchLoadingApi");
    console.log("URL:", CONTRACT_UNLOADING_ENDPOINTS.SEARCH_LOADING);
    console.log("Params:", params);
    try {
        const response = await axiosInstance.get(CONTRACT_UNLOADING_ENDPOINTS.SEARCH_LOADING, { params });
        console.log("<<< API RESPONSE (Search Loading):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Search Loading):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        throw error.response?.data || error.message;
    }
};

/**
 * Get all contract unloading records
 */
export const getAllUnloadingsApi = async () => {
    console.log(">>> API REQUEST: getAllUnloadingsApi");
    console.log("URL:", CONTRACT_UNLOADING_ENDPOINTS.GET_ALL);
    try {
        const response = await axiosInstance.get(CONTRACT_UNLOADING_ENDPOINTS.GET_ALL);
        console.log("<<< API RESPONSE (Get All Unloadings):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Get All Unloadings):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        throw error.response?.data || error.message;
    }
};

/**
 * Submit Seller Response for Interim Report
 * @param {string} id - Contract Unloading ID
 * @param {string} reportId - Interim Report ID
 * @param {Object} data - Payload data { seller_response: '...' }
 */
export const submitSellerResponseApi = async (id, reportId, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.SUBMIT_SELLER_RESPONSE(id, reportId);
    console.log(">>> API REQUEST: submitSellerResponseApi");
    console.log("URL:", url);
    console.log("Payload:", JSON.stringify(data, null, 2));
    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Seller Response):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Seller Response):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        throw error.response?.data || error.message;
    }
};

/**
 * Submit Seller Response for Pre-Unloading
 * @param {string} id - Contract Unloading ID
 * @param {Object} data - Payload data { response: '...' }
 */
export const submitPreUnloadingSellerResponseApi = async (id, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.SUBMIT_PRE_UNLOADING_SELLER_RESPONSE(id);
    console.log(">>> API REQUEST: submitPreUnloadingSellerResponseApi");
    console.log("URL:", url);
    console.log("Payload:", JSON.stringify(data, null, 2));
    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Pre-Unloading Seller Response):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Pre-Unloading Seller Response):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        throw error.response?.data || error.message;
    }
};

/**
 * Upload Sampling Video for Pre-Unloading
 */
export const uploadPreUnloadingVideoApi = async (id, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.UPLOAD_PRE_UNLOADING_VIDEO(id);
    console.log(">>> API REQUEST: uploadPreUnloadingVideoApi");
    console.log("URL:", url);
    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Pre-Unloading Video Upload):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Pre-Unloading Video Upload):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        throw error.response?.data || error.message;
    }
};

/**
 * Upload Sampling Video for Interim Report
 */
export const uploadInterimVideoApi = async (id, reportId, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.UPLOAD_INTERIM_VIDEO(id, reportId);
    console.log(">>> API REQUEST: uploadInterimVideoApi");
    console.log("URL:", url);
    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Interim Video Upload):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Interim Video Upload):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        throw error.response?.data || error.message;
    }
};

/**
 * Get Post Unloading Detail
 */
export const getPostUnloadingDetailApi = async (id) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.GET_POST_UNLOADING(id);
    console.log(">>> API REQUEST: getPostUnloadingDetailApi");
    console.log("URL:", url);
    try {
        const response = await axiosInstance.get(url);
        console.log("<<< API RESPONSE (Get Post Unloading):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Get Post Unloading):", error.message);
        throw error.response?.data || error.message;
    }
};

/**
 * Submit Seller Liability Choice
 */
export const submitPostUnloadingLiabilityChoiceApi = async (id, choiceData) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.SUBMIT_POST_UNLOADING_LIABILITY_CHOICE(id);
    console.log(">>> API REQUEST: submitPostUnloadingLiabilityChoiceApi");
    console.log("URL:", url);
    console.log("Payload:", JSON.stringify(choiceData));
    try {
        const response = await axiosInstance.post(url, choiceData);
        console.log("<<< API RESPONSE (Liability Choice):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Liability Choice):", error.message);
        throw error.response?.data || error.message;
    }
};

/**
 * Submit Post Unloading Final Report (Stage B)
 */
export const submitPostUnloadingFinalReportApi = async (id, finalReportData) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.SUBMIT_POST_UNLOADING_FINAL_REPORT(id);
    console.log(">>> API REQUEST: submitPostUnloadingFinalReportApi");
    console.log("URL:", url);
    try {
        const response = await axiosInstance.post(url, finalReportData);
        console.log("<<< API RESPONSE (Final Report):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Final Report):", error.message);
        throw error.response?.data || error.message;
    }
};

/**
 * Submit Seller Response for Claim Head
 */
export const submitPostUnloadingClaimHeadResponseApi = async (id, headId, responseData) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.SUBMIT_POST_UNLOADING_CLAIM_HEAD_SELLER_RESPONSE(id, headId);
    console.log(">>> API REQUEST: submitPostUnloadingClaimHeadResponseApi");
    console.log("URL:", url);
    console.log("Payload:", JSON.stringify(responseData));
    try {
        const response = await axiosInstance.post(url, responseData);
        console.log("<<< API RESPONSE (Claim Head Decision):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Claim Head Decision):", error.message);
        throw error.response?.data || error.message;
    }
};

/**
 * Get All Rejected Consignments
 */
export const getRejectedConsignmentsApi = async (id) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.GET_REJECTED_CONSIGNMENTS(id);
    console.log(">>> API REQUEST: getRejectedConsignmentsApi");
    console.log("URL:", url);
    try {
        const response = await axiosInstance.get(url);
        console.log("<<< API RESPONSE (Get Rejections):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Get Rejections):", error.message);
        throw error.response?.data || error.message;
    }
};

/**
 * Submit Rejection Seller Response
 */
export const submitRejectConsignmentSellerResponseApi = async (id, rejectionId, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.POST_REJECT_CONSIGNMENT_SELLER_RESPONSE(id, rejectionId);
    console.log(">>> API REQUEST: submitRejectConsignmentSellerResponseApi");
    console.log("URL:", url);
    console.log("Payload:", JSON.stringify(data));
    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Seller Rejection Response):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Seller Rejection Response):", error.message);
        throw error.response?.data || error.message;
    }
};

/**
 * Submit Rejection Buyer Revision
 */
export const submitRejectConsignmentBuyerRevisionApi = async (id, rejectionId, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.POST_REJECT_CONSIGNMENT_BUYER_REVISION(id, rejectionId);
    console.log(">>> API REQUEST: submitRejectConsignmentBuyerRevisionApi");
    console.log("URL:", url);
    console.log("Payload:", JSON.stringify(data));
    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Buyer Rejection Revision):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Buyer Rejection Revision):", error.message);
        throw error.response?.data || error.message;
    }
};



