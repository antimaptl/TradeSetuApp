import {
  GET_ALL_QUALITY_REBATE_SCHEDULES,
  GET_ALL_QUALITY_REBATE_SCHEDULES_SUCCESSFUL,
  GET_ALL_QUALITY_REBATE_SCHEDULES_FAILED,
  DELETE_QUALITY_REBATE_SCHEDULE,
  DELETE_QUALITY_REBATE_SCHEDULE_SUCCESSFUL,
  DELETE_QUALITY_REBATE_SCHEDULE_FAILED,
  CLEAR_ALL_QUALITY_REBATE_STATE,
} from "./actionTypes"

const initialState = {
  schedules: [],
  loading: false,
  error: null,
  deleteSuccess: false,
}

const allQualityRebateSchedules = (state = initialState, action) => {
  switch (action.type) {
    // Get All Quality Rebate Schedules
    case GET_ALL_QUALITY_REBATE_SCHEDULES:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case GET_ALL_QUALITY_REBATE_SCHEDULES_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        schedules: Array.isArray(action.payload) ? action.payload : (action.payload?.schedules || action.payload?.data || []),
        error: null,
      }
      break
    case GET_ALL_QUALITY_REBATE_SCHEDULES_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break

    // Delete Quality Rebate Schedule
    case DELETE_QUALITY_REBATE_SCHEDULE:
      state = {
        ...state,
        loading: true,
        error: null,
        deleteSuccess: false,
      }
      break
    case DELETE_QUALITY_REBATE_SCHEDULE_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        schedules: state.schedules.filter(schedule => schedule.id !== action.payload),
        deleteSuccess: true,
        error: null,
      }
      break
    case DELETE_QUALITY_REBATE_SCHEDULE_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
        deleteSuccess: false,
      }
      break

    // Clear State
    case CLEAR_ALL_QUALITY_REBATE_STATE:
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

export default allQualityRebateSchedules
