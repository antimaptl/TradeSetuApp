import axiosInstance from '../../axiosInstance';
import { ENTITY_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * All Entity API endpoints
 */

/**
 * Get all entities
 * @param {Object} [params] - Optional query params (e.g. { status: 'active', register_type: 'Broker' })
 * @returns {Promise} Response with array of entities
 */
export const getAllEntitiesApi = (params) => {
    const config = params && typeof params === 'object' && Object.keys(params).length > 0
        ? { params }
        : undefined;
    console.log('[ENTITY API] GET', ENTITY_ENDPOINTS.GET_ALL_ENTITIES, 'Params:', JSON.stringify(config?.params || {}));
    return axiosInstance.get(ENTITY_ENDPOINTS.GET_ALL_ENTITIES, config);
};

/**
 * Update entity
 * @param {Object} entityData - Updated entity data (must include id)
 * @returns {Promise} Response with updated entity
 */
export const updateEntityApi = (entityData) => {
    const { id } = entityData;
    console.log('Update Entity URL:', ENTITY_ENDPOINTS.UPDATE_ENTITY(id));
    console.log('Update Entity Payload:', entityData);
    return axiosInstance.put(ENTITY_ENDPOINTS.UPDATE_ENTITY(id), entityData);
};

/**
 * Delete entity
 * @param {String} id - Entity ID
 * @returns {Promise} Response confirming deletion
 */
export const deleteEntityApi = (id) => {
    console.log('Delete Entity URL:', ENTITY_ENDPOINTS.DELETE_ENTITY(id));
    return axiosInstance.delete(ENTITY_ENDPOINTS.DELETE_ENTITY(id));
};

/**
 * Search entities
 * @param {Object} params - Search parameters (name, gst, pan, q, all)
 * @returns {Promise} Response with matching entities
 */
export const searchEntityApi = (params) => {
    return axiosInstance.get(ENTITY_ENDPOINTS.SEARCH, { params });
};
