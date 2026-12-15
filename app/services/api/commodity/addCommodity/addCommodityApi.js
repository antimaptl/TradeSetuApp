import axiosInstance from '../../axiosInstance';
import { COMMODITY_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Add Commodity API endpoints
 */

/**
 * Add new user commodity
 * @param {Object} commodityData - { category_name, subcategory_name, variety_name }
 * @returns {Promise} Response with created commodity
 */
export const addCommodityApi = (commodityData) => {
  return axiosInstance.post(COMMODITY_ENDPOINTS.POST_USER_COMMODITY, commodityData);
};
