import {
  SEARCH_CONTRACTS,
  SEARCH_CONTRACTS_SUCCESSFUL,
  SEARCH_CONTRACTS_FAILED,
  CLEAR_SEARCH_CONTRACTS_STATE,
  CLEAR_CANCEL_STATE,
  CHECK_CONTRACT_LOADING,
  CHECK_CONTRACT_LOADING_SUCCESS,
  CHECK_CONTRACT_LOADING_FAILED,
  SUBMIT_CANCELLATION_REQUEST,
  SUBMIT_CANCELLATION_REQUEST_SUCCESS,
  SUBMIT_CANCELLATION_REQUEST_FAILED,
} from "./actionTypes"

const initialState = {
  searchResults: [],
  loading: false,
  error: null,
  success: false,
  // Loading check
  loadingCheckData: null,
  loadingCheckLoading: false,
  loadingCheckError: null,
  // Cancellation request
  cancellationRequestLoading: false,
  cancellationRequestSuccess: false,
  cancellationRequestError: null,
  cancellationRequestData: null,
}

const cancelContractReducer = (state = initialState, action) => {
  switch (action.type) {
    case SEARCH_CONTRACTS:
      return { ...state, loading: true, error: null, success: false }

    case SEARCH_CONTRACTS_SUCCESSFUL:
      return { ...state, searchResults: action.payload, loading: false, success: true, error: null }

    case SEARCH_CONTRACTS_FAILED:
      return { ...state, loading: false, error: action.payload, success: false }

    case CLEAR_SEARCH_CONTRACTS_STATE:
      return { ...initialState }

    case CLEAR_CANCEL_STATE:
      return {
        ...state,
        error: null,
        loadingCheckData: null,
        loadingCheckError: null,
        cancellationRequestLoading: false,
        cancellationRequestSuccess: false,
        cancellationRequestError: null,
        cancellationRequestData: null,
      }

    // Check contract loading
    case CHECK_CONTRACT_LOADING:
      return { ...state, loadingCheckLoading: true, loadingCheckError: null, loadingCheckData: null }

    case CHECK_CONTRACT_LOADING_SUCCESS:
      return { ...state, loadingCheckLoading: false, loadingCheckData: action.payload }

    case CHECK_CONTRACT_LOADING_FAILED:
      return { ...state, loadingCheckLoading: false, loadingCheckError: action.payload }

    // Cancellation request
    case SUBMIT_CANCELLATION_REQUEST:
      return { ...state, cancellationRequestLoading: true, cancellationRequestError: null, cancellationRequestSuccess: false }

    case SUBMIT_CANCELLATION_REQUEST_SUCCESS:
      return {
        ...state,
        cancellationRequestLoading: false,
        cancellationRequestSuccess: true,
        cancellationRequestData: action.payload,
      }

    case SUBMIT_CANCELLATION_REQUEST_FAILED:
      return {
        ...state,
        cancellationRequestLoading: false,
        cancellationRequestError: action.payload,
      }

    default:
      return state
  }
}

export default cancelContractReducer
