import {
  SEARCH_LOADING_CONTRACTS,
  SEARCH_LOADING_CONTRACTS_SUCCESSFUL,
  SEARCH_LOADING_CONTRACTS_FAILED,
  CLEAR_SEARCH_LOADING_CONTRACTS_STATE,
  GET_ALL_CONTRACTS_FOR_LOADING,
  GET_ALL_CONTRACTS_FOR_LOADING_SUCCESSFUL,
  GET_ALL_CONTRACTS_FOR_LOADING_FAILED,
  UPDATE_LOADING,
  UPDATE_LOADING_SUCCESSFUL,
  UPDATE_LOADING_FAILED,
  CLEAR_UPDATE_LOADING_STATE,
} from "./actionTypes"

const initialState = {
  searchResults: [],
  loading: false,
  error: null,
  success: false,
  contracts: [],
  contractsLoading: false,
  contractsError: null,
  updateLoading: false,
  updateError: null,
  updateSuccess: false,
  updatedLoading: null,
}

const updateNewLoadingReducer = (state = initialState, action) => {
  switch (action.type) {
    case SEARCH_LOADING_CONTRACTS:
      return {
        ...state,
        loading: true,
        error: null,
        success: false,
      }

    case SEARCH_LOADING_CONTRACTS_SUCCESSFUL:
      return {
        ...state,
        searchResults: action.payload,
        loading: false,
        success: true,
        error: null,
      }

    case SEARCH_LOADING_CONTRACTS_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
        success: false,
      }

    case CLEAR_SEARCH_LOADING_CONTRACTS_STATE:
      return {
        ...state,
        searchResults: [],
        loading: false,
        error: null,
        success: false,
      }

    case GET_ALL_CONTRACTS_FOR_LOADING:
      return {
        ...state,
        contractsLoading: true,
        contractsError: null,
      }

    case GET_ALL_CONTRACTS_FOR_LOADING_SUCCESSFUL:
      return {
        ...state,
        contracts: action.payload,
        contractsLoading: false,
        contractsError: null,
      }

    case GET_ALL_CONTRACTS_FOR_LOADING_FAILED:
      return {
        ...state,
        contractsLoading: false,
        contractsError: action.payload,
      }

    case UPDATE_LOADING:
      return {
        ...state,
        updateLoading: true,
        updateError: null,
        updateSuccess: false,
      }

    case UPDATE_LOADING_SUCCESSFUL:
      return {
        ...state,
        updateLoading: false,
        updateSuccess: true,
        updateError: null,
        updatedLoading: action.payload,
      }

    case UPDATE_LOADING_FAILED:
      return {
        ...state,
        updateLoading: false,
        updateError: action.payload,
        updateSuccess: false,
      }

    case CLEAR_UPDATE_LOADING_STATE:
      return {
        ...state,
        updateLoading: false,
        updateError: null,
        updateSuccess: false,
        updatedLoading: null,
      }

    default:
      return state
  }
}

export default updateNewLoadingReducer
