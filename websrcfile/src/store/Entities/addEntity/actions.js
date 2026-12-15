import {
  ADD_ENTITY,
  ADD_ENTITY_SUCCESSFUL,
  ADD_ENTITY_FAILED,
  CLEAR_ENTITY_STATE,
} from "./actionTypes"

export const addEntity = entity => {
  return {
    type: ADD_ENTITY,
    payload: { entity },
  }
}

export const addEntitySuccessful = entity => {
  return {
    type: ADD_ENTITY_SUCCESSFUL,
    payload: entity,
  }
}

export const addEntityFailed = error => {
  return {
    type: ADD_ENTITY_FAILED,
    payload: error,
  }
}

export const clearEntityState = () => {
  return {
    type: CLEAR_ENTITY_STATE,
  }
}
