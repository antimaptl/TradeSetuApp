import {
  GET_ALL_CONTRACT_UNLOADING,
  GET_ALL_CONTRACT_UNLOADING_SUCCESSFUL,
  GET_ALL_CONTRACT_UNLOADING_FAILED,
  CLEAR_ALL_CONTRACT_UNLOADING_STATE,
} from "./actionTypes"

const initialState = {
  unloadingList: [],
  loading: false,
  error: null,
  success: false,
}

const AllUnloading = (state = initialState, action) => {
  switch (action.type) {
    case GET_ALL_CONTRACT_UNLOADING:
      return {
        ...state,
        loading: true,
        error: null,
        success: false,
      }

    case GET_ALL_CONTRACT_UNLOADING_SUCCESSFUL:
      return {
        ...state,
        unloadingList: action.payload,
        loading: false,
        success: true,
        error: null,
      }

    case GET_ALL_CONTRACT_UNLOADING_FAILED:
      return {
        ...state,
        error: action.payload,
        loading: false,
        success: false,
      }

    case CLEAR_ALL_CONTRACT_UNLOADING_STATE:
      return initialState

    default:
      return state
  }
}

export default AllUnloading
