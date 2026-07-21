import {
  GET_ALL_ENTITIES,
  GET_ALL_ENTITIES_SUCCESSFUL,
  GET_ALL_ENTITIES_FAILED,
  UPDATE_ENTITY,
  UPDATE_ENTITY_SUCCESSFUL,
  UPDATE_ENTITY_FAILED,
  DELETE_ENTITY,
  DELETE_ENTITY_SUCCESSFUL,
  DELETE_ENTITY_FAILED,
} from "./actionTypes"

// Get All Entities
export const getAllEntities = () => {
  return {
    type: GET_ALL_ENTITIES,
  }
}

export const getAllEntitiesSuccessful = entities => {
  return {
    type: GET_ALL_ENTITIES_SUCCESSFUL,
    payload: entities,
  }
}

export const getAllEntitiesFailed = error => {
  return {
    type: GET_ALL_ENTITIES_FAILED,
    payload: error,
  }
}

// Update Entity
export const updateEntity = entity => {
  return {
    type: UPDATE_ENTITY,
    payload: { entity },
  }
}

export const updateEntitySuccessful = entity => {
  return {
    type: UPDATE_ENTITY_SUCCESSFUL,
    payload: entity,
  }
}

export const updateEntityFailed = error => {
  return {
    type: UPDATE_ENTITY_FAILED,
    payload: error,
  }
}

// Delete Entity
export const deleteEntity = entityId => {
  return {
    type: DELETE_ENTITY,
    payload: { entityId },
  }
}

export const deleteEntitySuccessful = entityId => {
  return {
    type: DELETE_ENTITY_SUCCESSFUL,
    payload: entityId,
  }
}

export const deleteEntityFailed = error => {
  return {
    type: DELETE_ENTITY_FAILED,
    payload: error,
  }
}
