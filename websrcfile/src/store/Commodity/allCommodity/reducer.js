import {
  GET_ALL_USER_COMMODITIES,
  GET_ALL_USER_COMMODITIES_SUCCESSFUL,
  GET_ALL_USER_COMMODITIES_FAILED,
  UPDATE_USER_COMMODITY,
  UPDATE_USER_COMMODITY_SUCCESSFUL,
  UPDATE_USER_COMMODITY_FAILED,
  DELETE_USER_COMMODITY,
  DELETE_USER_COMMODITY_SUCCESSFUL,
  DELETE_USER_COMMODITY_FAILED,
} from "./actionTypes"

const initialState = {
  commodities: [],
  loading: false,
  error: null,
}

const allCommodities = (state = initialState, action) => {
  switch (action.type) {
    case GET_ALL_USER_COMMODITIES:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case GET_ALL_USER_COMMODITIES_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        commodities: action.payload,
        error: null,
      }
      break
    case GET_ALL_USER_COMMODITIES_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break
    case UPDATE_USER_COMMODITY:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case UPDATE_USER_COMMODITY_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        // Keep commodities as-is since we refresh the list after update
        error: null,
      }
      break
    case UPDATE_USER_COMMODITY_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break
    case DELETE_USER_COMMODITY:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case DELETE_USER_COMMODITY_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        commodities: state.commodities.filter(commodity => commodity.id !== action.payload),
        error: null,
      }
      break
    case DELETE_USER_COMMODITY_FAILED:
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

export default allCommodities
