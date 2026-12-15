import {
  GET_CATEGORIES,
  GET_CATEGORIES_SUCCESSFUL,
  GET_CATEGORIES_FAILED,
  GET_SUBCATEGORIES,
  GET_SUBCATEGORIES_SUCCESSFUL,
  GET_SUBCATEGORIES_FAILED,
  GET_VARIETIES,
  GET_VARIETIES_SUCCESSFUL,
  GET_VARIETIES_FAILED,
  ADD_QUALITY_REBATE_SCHEDULE,
  ADD_QUALITY_REBATE_SCHEDULE_SUCCESSFUL,
  ADD_QUALITY_REBATE_SCHEDULE_FAILED,
  CLEAR_QUALITY_REBATE_STATE,
} from "./actionTypes"

const initialState = {
  categories: [],
  subcategories: [],
  varieties: [],
  loading: false,
  error: null,
  success: false,
  addedSchedule: null,
}

const qualityRebate = (state = initialState, action) => {
  switch (action.type) {
    // Get Categories
    case GET_CATEGORIES:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case GET_CATEGORIES_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        categories: Array.isArray(action.payload) ? action.payload : (action.payload?.categories || action.payload?.data || []),
        error: null,
      }
      break
    case GET_CATEGORIES_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break

    // Get Subcategories
    case GET_SUBCATEGORIES:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case GET_SUBCATEGORIES_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        subcategories: Array.isArray(action.payload) ? action.payload : (action.payload?.subcategories || action.payload?.data || []),
        error: null,
      }
      break
    case GET_SUBCATEGORIES_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break

    // Get Varieties
    case GET_VARIETIES:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case GET_VARIETIES_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        varieties: Array.isArray(action.payload) ? action.payload : (action.payload?.varieties || action.payload?.data || []),
        error: null,
      }
      break
    case GET_VARIETIES_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break

    // Add Quality Rebate Schedule
    case ADD_QUALITY_REBATE_SCHEDULE:
      state = {
        ...state,
        loading: true,
        error: null,
        success: false,
      }
      break
    case ADD_QUALITY_REBATE_SCHEDULE_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        addedSchedule: action.payload,
        success: true,
        error: null,
      }
      break
    case ADD_QUALITY_REBATE_SCHEDULE_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
        success: false,
      }
      break

    // Clear State
    case CLEAR_QUALITY_REBATE_STATE:
      state = {
        ...initialState,
      }
      break

    default:
      state = { ...state }
      break
  }
  return state
}

export default qualityRebate
