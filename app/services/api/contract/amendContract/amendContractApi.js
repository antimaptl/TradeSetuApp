import axiosInstance from '../../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../../constants/apiEndpoints';

export const searchContractForAmendmentApi = async (searchParams) => {
    // Construct query string from params
    const query = new URLSearchParams(searchParams).toString();
    // Assuming a search endpoint exists or re-using get all with filters
    return await axiosInstance.get(`${CONTRACT_ENDPOINTS.SEARCH}?${query}`);
};

export const amendContractApi = async (amendData) => {
    return await axiosInstance.post('/contract-amendment/submit', amendData);
};

