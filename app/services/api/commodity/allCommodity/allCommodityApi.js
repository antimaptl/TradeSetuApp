import axiosInstance from '../../axiosInstance';
import { COMMODITY_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * All Commodity API endpoints
 */

/**
 * Get all user commodities
 * @returns {Promise} Response with array of commodities
 */
export const getAllCommoditiesApi = () => {
  return axiosInstance.get(COMMODITY_ENDPOINTS.GET_ALL_USER_COMMODITIES);
};

/**
 * Update user commodity
 * @param {Object} commodityData - Updated commodity data
 * @returns {Promise} Response with updated commodity
 */
export const updateCommodityApi = (commodityData) => {
  // Check if we are updating a specific variety
  if (commodityData.variety_id) {
    const payload = {
      variety_name: commodityData.variety_name,
      category_name: commodityData.category_name,
      subcategory_name: commodityData.subcategory_name
    };
    console.log('Updating Variety:', commodityData.variety_id, payload);
    return axiosInstance.put(COMMODITY_ENDPOINTS.UPDATE_VARIETY(commodityData.variety_id), payload);
  }

  return axiosInstance.put(COMMODITY_ENDPOINTS.PUT_UPDATE_USER_COMMODITY, commodityData);
};

/**
 * Delete user commodity
 * @param {String} id - Commodity ID
 * @returns {Promise} Response confirming deletion
 */
export const deleteCommodityApi = (id) => {
  return axiosInstance.delete(`${COMMODITY_ENDPOINTS.DELETE_USER_COMMODITY}/${id}`);
};
