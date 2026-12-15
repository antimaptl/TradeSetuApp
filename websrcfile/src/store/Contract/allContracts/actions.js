import {
  GET_ALL_CONTRACTS,
  GET_ALL_CONTRACTS_SUCCESSFUL,
  GET_ALL_CONTRACTS_FAILED,
  CLEAR_ALL_CONTRACTS_STATE,
} from "./actionTypes"

// Get all contracts
export const getAllContracts = () => ({
  type: GET_ALL_CONTRACTS,
})

export const getAllContractsSuccessful = (contracts) => ({
  type: GET_ALL_CONTRACTS_SUCCESSFUL,
  payload: contracts,
})

export const getAllContractsFailed = (error) => ({
  type: GET_ALL_CONTRACTS_FAILED,
  payload: error,
})

export const clearAllContractsState = () => ({
  type: CLEAR_ALL_CONTRACTS_STATE,
})
