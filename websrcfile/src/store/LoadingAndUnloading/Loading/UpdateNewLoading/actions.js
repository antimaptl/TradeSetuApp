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

// Search contracts for loading
export const searchLoadingContracts = (searchParams) => ({
  type: SEARCH_LOADING_CONTRACTS,
  payload: searchParams,
})

export const searchLoadingContractsSuccessful = (contracts) => ({
  type: SEARCH_LOADING_CONTRACTS_SUCCESSFUL,
  payload: contracts,
})

export const searchLoadingContractsFailed = (error) => ({
  type: SEARCH_LOADING_CONTRACTS_FAILED,
  payload: error,
})

export const clearSearchLoadingContractsState = () => ({
  type: CLEAR_SEARCH_LOADING_CONTRACTS_STATE,
})

// Get all contracts for loading
export const getAllContractsForLoading = () => ({
  type: GET_ALL_CONTRACTS_FOR_LOADING,
})

export const getAllContractsForLoadingSuccessful = (contracts) => ({
  type: GET_ALL_CONTRACTS_FOR_LOADING_SUCCESSFUL,
  payload: contracts,
})

export const getAllContractsForLoadingFailed = (error) => ({
  type: GET_ALL_CONTRACTS_FOR_LOADING_FAILED,
  payload: error,
})

// Update loading
export const updateLoading = (loadingData, documentFiles) => ({
  type: UPDATE_LOADING,
  payload: { loadingData, documentFiles },
})

export const updateLoadingSuccessful = (loading) => ({
  type: UPDATE_LOADING_SUCCESSFUL,
  payload: loading,
})

export const updateLoadingFailed = (error) => ({
  type: UPDATE_LOADING_FAILED,
  payload: error,
})

export const clearUpdateLoadingState = () => ({
  type: CLEAR_UPDATE_LOADING_STATE,
})
