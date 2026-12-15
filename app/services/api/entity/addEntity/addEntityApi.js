import axiosInstance from '../../axiosInstance';
import { ENTITY_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Add Entity API endpoints
 */

/**
 * Add new entity
 * @param {Object} entityData - { register_type, gst_number, pan_number, entity_name, entity_type, address, email_id }
 * @returns {Promise} Response with created entity
 */
export const addEntityApi = (entityData) => {
  // Remove empty optional fields to avoid unique constraint violations
  const cleanedData = { ...entityData };
  if (!cleanedData.gst_number) delete cleanedData.gst_number;
  if (!cleanedData.email_id) delete cleanedData.email_id;

  return axiosInstance.post(ENTITY_ENDPOINTS.ADD_ENTITY, cleanedData);
};
