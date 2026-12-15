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

const initialState = {
  entities: [],
  loading: false,
  error: null,
}

const allEntities = (state = initialState, action) => {
  switch (action.type) {
    case GET_ALL_ENTITIES:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case GET_ALL_ENTITIES_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        entities: action.payload,
        error: null,
      }
      break
    case GET_ALL_ENTITIES_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break
    case UPDATE_ENTITY:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case UPDATE_ENTITY_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        entities: state.entities.map(entity =>
          entity.id === action.payload.id ? action.payload : entity
        ),
        error: null,
      }
      break
    case UPDATE_ENTITY_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break
    case DELETE_ENTITY:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case DELETE_ENTITY_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        entities: state.entities.filter(entity => entity.id !== action.payload),
        error: null,
      }
      break
    case DELETE_ENTITY_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break
    default:
      state = { ...state }
      break
  }
  return state
}

export default allEntities
