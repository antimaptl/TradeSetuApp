import {
  GET_GENERIC_COMMODITY_LIST,
  GET_GENERIC_COMMODITY_LIST_SUCCESSFUL,
  GET_GENERIC_COMMODITY_LIST_FAILED,
  ADD_USER_COMMODITY,
  ADD_USER_COMMODITY_SUCCESSFUL,
  ADD_USER_COMMODITY_FAILED,
  CLEAR_COMMODITY_STATE,
} from "./actionTypes"

const initialState = {
  genericCommodities: [],
  loading: false,
  error: null,
  addCommodityError: null,
  success: false,
  addedCommodity: null,
}

const commodity = (state = initialState, action) => {
  switch (action.type) {
    case GET_GENERIC_COMMODITY_LIST:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case GET_GENERIC_COMMODITY_LIST_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        genericCommodities: action.payload,
        error: null,
      }
      break
    case GET_GENERIC_COMMODITY_LIST_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break
    case ADD_USER_COMMODITY:
      state = {
        ...state,
        loading: true,
        success: false,
        addCommodityError: null,
      }
      break
    case ADD_USER_COMMODITY_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        addedCommodity: action.payload,
        success: true,
        addCommodityError: null,
      }
      break
    case ADD_USER_COMMODITY_FAILED:
      state = {
        ...state,
        loading: false,
        success: false,
        addCommodityError: action.payload,
      }
      break
    case CLEAR_COMMODITY_STATE:
      state = {
        ...state,
        success: false,
        addCommodityError: null,
        addedCommodity: null,
      }
      break
    default:
      state = { ...state }
      break
  }
  return state
}

export default commodity
