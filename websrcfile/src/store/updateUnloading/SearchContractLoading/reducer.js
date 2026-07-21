import {
  SEARCH_CONTRACT_LOADING_BY_TRUCK,
  SEARCH_CONTRACT_LOADING_BY_TRUCK_SUCCESSFUL,
  SEARCH_CONTRACT_LOADING_BY_TRUCK_FAILED,
  CLEAR_SEARCH_CONTRACT_LOADING_STATE,
} from "./actionTypes"

const initialState = {
  loading: false,
  error: null,
  success: false,
  searchResults: [],
}

const searchContractLoading = (state = initialState, action) => {
  switch (action.type) {
    case SEARCH_CONTRACT_LOADING_BY_TRUCK:
      return {
        ...state,
        loading: true,
        error: null,
        success: false,
      }

    case SEARCH_CONTRACT_LOADING_BY_TRUCK_SUCCESSFUL:
      return {
        ...state,
        loading: false,
        searchResults: action.payload,
        success: true,
        error: null,
      }

    case SEARCH_CONTRACT_LOADING_BY_TRUCK_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
        success: false,
        searchResults: [],
      }

    case CLEAR_SEARCH_CONTRACT_LOADING_STATE:
      return initialState

    default:
      return state
  }
}

export default searchContractLoading
