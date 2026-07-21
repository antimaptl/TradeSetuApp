import axiosInstance from '../axiosInstance';
import { TRANSPORTER_ENDPOINTS } from '../../../constants/apiEndpoints';

// Search Transporter API
export const searchTransporterApi = (searchQuery) => {
  const endpoint = `${TRANSPORTER_ENDPOINTS.SEARCH}?searchTerm=${searchQuery}`;
  // console.log('====== HIT SEARCH API ======');
  // console.log('Endpoint URL:', endpoint);
  // console.log('Search Query:', searchQuery);
  return axiosInstance.get(endpoint);
};

// Create Transporter API
export const createTransporterApi = (data) => {
  const payload = { company: data };
  console.log('====== HIT CREATE TRANSPORTER API ======');
  console.log('Endpoint URL:', TRANSPORTER_ENDPOINTS.CREATE);
  console.log('Payload Data:', payload);
  return axiosInstance.post(TRANSPORTER_ENDPOINTS.CREATE, payload);
};

// Get All Transporters API (for future use)
export const getAllTransportersApi = () => {
  return axiosInstance.get(TRANSPORTER_ENDPOINTS.ALL);
};

// Update Transporter status API
export const updateTransporterApi = (id, status) => {
  return axiosInstance.put(`/transporter/${id}`, { status });
};
