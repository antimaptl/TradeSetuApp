import axiosInstance from '../../axiosInstance';
import { QUALITY_REBATE_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * All Quality and Rebate Schedule API endpoints
 */

/**
 * Get all quality rebate schedules
 * @returns {Promise} Response with array of all schedules
 */
export const getAllQualityRebateSchedulesApi = () => {
  return axiosInstance.get(QUALITY_REBATE_ENDPOINTS.GET_ALL_QUALITY_REBATE_SCHEDULES);
};

/**
 * Update quality rebate schedule
 * @param {String} id - Schedule ID
 * @param {Object} scheduleData - Updated schedule data
 * @returns {Promise} Response with updated schedule
 */
export const updateQualityRebateScheduleApi = (id, scheduleData) => {
  return axiosInstance.put(
    QUALITY_REBATE_ENDPOINTS.PUT_QUALITY_REBATE_SCHEDULE.replace(':id', id),
    scheduleData
  );
};

/**
 * Delete quality rebate schedule
 * @param {String} id - Schedule ID
 * @returns {Promise} Response confirming deletion
 */
export const deleteQualityRebateScheduleApi = (id) => {
  return axiosInstance.delete(
    QUALITY_REBATE_ENDPOINTS.DELETE_QUALITY_REBATE_SCHEDULE.replace(':id', id)
  );
};
