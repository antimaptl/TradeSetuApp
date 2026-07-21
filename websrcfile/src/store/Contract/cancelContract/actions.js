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

// Search contracts
export const searchContracts = (searchParams) => ({
  type: SEARCH_CONTRACTS,
  payload: searchParams,
})

export const searchContractsSuccessful = (contracts) => ({
  type: SEARCH_CONTRACTS_SUCCESSFUL,
  payload: contracts,
})

export const searchContractsFailed = (error) => ({
  type: SEARCH_CONTRACTS_FAILED,
  payload: error,
})

export const clearSearchContractsState = () => ({
  type: CLEAR_SEARCH_CONTRACTS_STATE,
})

export const clearCancelState = () => ({
  type: CLEAR_CANCEL_STATE,
})

// Check contract loading before cancellation
export const checkContractLoading = (contractId) => ({
  type: CHECK_CONTRACT_LOADING,
  payload: contractId,
})

export const checkContractLoadingSuccess = (data) => ({
  type: CHECK_CONTRACT_LOADING_SUCCESS,
  payload: data,
})

export const checkContractLoadingFailed = (error) => ({
  type: CHECK_CONTRACT_LOADING_FAILED,
  payload: error,
})

// Submit cancellation request
export const submitCancellationRequest = (cancellationData) => ({
  type: SUBMIT_CANCELLATION_REQUEST,
  payload: cancellationData,
})

export const submitCancellationRequestSuccess = (data) => ({
  type: SUBMIT_CANCELLATION_REQUEST_SUCCESS,
  payload: data,
})

export const submitCancellationRequestFailed = (error) => ({
  type: SUBMIT_CANCELLATION_REQUEST_FAILED,
  payload: error,
})
