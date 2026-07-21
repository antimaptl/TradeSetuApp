import {
  ADD_ENTITY,
  ADD_ENTITY_SUCCESSFUL,
  ADD_ENTITY_FAILED,
  CLEAR_ENTITY_STATE,
} from "./actionTypes"

const initialState = {
  addEntityError: null,
  message: null,
  loading: false,
  entity: null,
  success: false,
}

const addEntity = (state = initialState, action) => {
  switch (action.type) {
    case ADD_ENTITY:
      state = {
        ...state,
        loading: true,
        success: false,
        addEntityError: null,
      }
      break
    case ADD_ENTITY_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        entity: action.payload,
        success: true,
        addEntityError: null,
      }
      break
    case ADD_ENTITY_FAILED:
      state = {
        ...state,
        entity: null,
        loading: false,
        success: false,
        addEntityError: action.payload,
      }
      break
    case CLEAR_ENTITY_STATE:
      state = initialState
      break
    default:
      state = { ...state }
      break
  }
  return state
}

export default addEntity
