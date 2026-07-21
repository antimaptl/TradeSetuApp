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
} from "./actionTypes"

// Search contracts for amend
export const searchAmendContracts = (searchParams) => ({
  type: SEARCH_AMEND_CONTRACTS,
  payload: searchParams,
})

export const searchAmendContractsSuccessful = (contracts) => ({
  type: SEARCH_AMEND_CONTRACTS_SUCCESSFUL,
  payload: contracts,
})

export const searchAmendContractsFailed = (error) => ({
  type: SEARCH_AMEND_CONTRACTS_FAILED,
  payload: error,
})

export const clearSearchAmendContractsState = () => ({
  type: CLEAR_SEARCH_AMEND_CONTRACTS_STATE,
})

// Check contract loading status (amend-specific)
export const checkAmendContractLoading = (contractId) => ({
  type: CHECK_AMEND_CONTRACT_LOADING,
  payload: contractId,
})

export const checkAmendContractLoadingSuccess = (data) => ({
  type: CHECK_AMEND_CONTRACT_LOADING_SUCCESS,
  payload: data,
})

export const checkAmendContractLoadingFailed = (error) => ({
  type: CHECK_AMEND_CONTRACT_LOADING_FAILED,
  payload: error,
})

// Submit contract amendment
export const amendContract = (amendmentData) => ({
  type: AMEND_CONTRACT,
  payload: amendmentData,
})

export const amendContractSuccessful = (contract) => ({
  type: AMEND_CONTRACT_SUCCESSFUL,
  payload: contract,
})

export const amendContractFailed = (error) => ({
  type: AMEND_CONTRACT_FAILED,
  payload: error,
})
