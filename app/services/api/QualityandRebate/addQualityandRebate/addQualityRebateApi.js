import axiosInstance from '../../axiosInstance';
import { QUALITY_REBATE_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Quality and Rebate API endpoints
 */

/**
 * Get all categories (commodities) for the user's company
 * @param {String} companyId - Company ID
 * @returns {Promise} Response with array of categories
 */
export const getCategoriesApi = (companyId) => {
  return axiosInstance.get(QUALITY_REBATE_ENDPOINTS.GET_CATEGORIES, {
    params: { company_id: companyId }
  });
};

/**
 * Get subcategories for a specific category
 * @param {String} categoryId - Category ID
 * @returns {Promise} Response with array of subcategories
 */
export const getSubcategoriesApi = (categoryId) => {
  return axiosInstance.get(
    QUALITY_REBATE_ENDPOINTS.GET_SUBCATEGORIES.replace(':category_id', categoryId)
  );
};

/**
 * Get varieties for a specific subcategory
 * @param {String} subcategoryId - Subcategory ID
 * @returns {Promise} Response with array of varieties
 */
export const getVarietiesApi = (subcategoryId) => {
  return axiosInstance.get(
    QUALITY_REBATE_ENDPOINTS.GET_VARIETIES.replace(':subcategory_id', subcategoryId)
  );
};

/**
 * Add new quality and rebate schedule
 * @param {Object} scheduleData - Schedule data to add
 * @returns {Promise} Response with created schedule
 */
export const addQualityRebateScheduleApi = (scheduleData) => {
  return axiosInstance.post(QUALITY_REBATE_ENDPOINTS.POST_QUALITY_REBATE_SCHEDULE, scheduleData);
};
