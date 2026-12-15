import {
  VEHICLE_CHANGE,
  VEHICLE_CHANGE_SUCCESSFUL,
  VEHICLE_CHANGE_FAILED,
  CLEAR_VEHICLE_CHANGE_STATE,
} from "./actionTypes"

const initialState = {
  loading: false,
  error: null,
  success: false,
  updatedLoading: null,
}

const vehicleChange = (state = initialState, action) => {
  switch (action.type) {
    case VEHICLE_CHANGE:
      return {
        ...state,
        loading: true,
        error: null,
        success: false,
      }

    case VEHICLE_CHANGE_SUCCESSFUL:
      return {
        ...state,
        loading: false,
        updatedLoading: action.payload,
        success: true,
        error: null,
      }

    case VEHICLE_CHANGE_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
        success: false,
      }

    case CLEAR_VEHICLE_CHANGE_STATE:
      return initialState

    default:
      return state
  }
}

export default vehicleChange
