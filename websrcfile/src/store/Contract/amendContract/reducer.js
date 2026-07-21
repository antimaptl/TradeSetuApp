import {
  SEARCH_AMEND_CONTRACTS,
  SEARCH_AMEND_CONTRACTS_SUCCESSFUL,
  SEARCH_AMEND_CONTRACTS_FAILED,
  CLEAR_SEARCH_AMEND_CONTRACTS_STATE,
  CHECK_AMEND_CONTRACT_LOADING,
  CHECK_AMEND_CONTRACT_LOADING_SUCCESS,
  CHECK_AMEND_CONTRACT_LOADING_FAILED,
  AMEND_CONTRACT,
  AMEND_CONTRACT_SUCCESSFUL,
  AMEND_CONTRACT_FAILED,
  CLEAR_AMEND_STATE,
} from "./actionTypes"

const initialState = {
  contracts: [],
  amendedContract: null,
  error: null,
  loading: false,
  amendLoading: false,
  success: false,
  amendSuccess: false,
  // Loading check
  loadingCheckData: null,
  loadingCheckLoading: false,
  loadingCheckError: null,
}

const AmendContract = (state = initialState, action) => {
  switch (action.type) {
    case SEARCH_AMEND_CONTRACTS:
      return { ...state, loading: true, error: null, success: false }

    case SEARCH_AMEND_CONTRACTS_SUCCESSFUL:
      return { ...state, contracts: action.payload, loading: false, success: true, error: null }

    case SEARCH_AMEND_CONTRACTS_FAILED:
      return { ...state, error: action.payload, loading: false, success: false }

    case CLEAR_SEARCH_AMEND_CONTRACTS_STATE:
      return initialState

    // Loading check
    case CHECK_AMEND_CONTRACT_LOADING:
      return { ...state, loadingCheckLoading: true, loadingCheckError: null, loadingCheckData: null }

    case CHECK_AMEND_CONTRACT_LOADING_SUCCESS:
      return { ...state, loadingCheckLoading: false, loadingCheckData: action.payload }

    case CHECK_AMEND_CONTRACT_LOADING_FAILED:
      return { ...state, loadingCheckLoading: false, loadingCheckError: action.payload }

    // Amendment submission
    case AMEND_CONTRACT:
      return { ...state, amendLoading: true, error: null, amendSuccess: false }

    case AMEND_CONTRACT_SUCCESSFUL:
      return {
        ...state,
        amendedContract: action.payload,
        amendLoading: false,
        amendSuccess: true,
        error: null,
      }

    case AMEND_CONTRACT_FAILED:
      return { ...state, error: action.payload, amendLoading: false, amendSuccess: false }

    case CLEAR_AMEND_STATE:
      return {
        ...state,
        amendedContract: null,
        amendLoading: false,
        amendSuccess: false,
        loadingCheckData: null,
        loadingCheckLoading: false,
        loadingCheckError: null,
        error: null,
      }

    default:
      return state
  }
}

export default AmendContract
