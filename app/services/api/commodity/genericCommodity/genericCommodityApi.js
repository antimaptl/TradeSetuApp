import axiosInstance from '../../axiosInstance';
import { COMMODITY_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Generic Commodity API endpoints
 */

/**
 * Get generic commodity list
 * @returns {Promise} Response with commodity list
 */
export const getGenericCommodityListApi = () => {
  return axiosInstance.get(COMMODITY_ENDPOINTS.GET_GENERIC_COMMODITY_LIST);
};
