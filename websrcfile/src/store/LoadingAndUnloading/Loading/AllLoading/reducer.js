import {
  GET_ALL_LOADINGS,
  GET_ALL_LOADINGS_SUCCESSFUL,
  GET_ALL_LOADINGS_FAILED,
  CLEAR_ALL_LOADINGS_STATE,
} from "./actionTypes"

const initialState = {
  loadings: [],
  loading: false,
  error: null,
  success: false,
}

const AllLoadings = (state = initialState, action) => {
  switch (action.type) {
    case GET_ALL_LOADINGS:
      return {
        ...state,
        loading: true,
        error: null,
      }

    case GET_ALL_LOADINGS_SUCCESSFUL:
      return {
        ...state,
        loadings: action.payload,
        loading: false,
        success: true,
      }

    case GET_ALL_LOADINGS_FAILED:
      return {
        ...state,
        error: action.payload,
        loading: false,
        success: false,
      }

    case CLEAR_ALL_LOADINGS_STATE:
      return {
        ...initialState,
      }

    default:
      return state
  }
}

export default AllLoadings
