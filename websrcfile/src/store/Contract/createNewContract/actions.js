import {
  CREATE_NEW_CONTRACT,
  CREATE_NEW_CONTRACT_SUCCESSFUL,
  CREATE_NEW_CONTRACT_FAILED,
  CLEAR_CREATE_CONTRACT_STATE,
  GET_USERS_BY_ENTITY_IDS,
  GET_USERS_BY_ENTITY_IDS_SUCCESSFUL,
  GET_USERS_BY_ENTITY_IDS_FAILED,
} from "./actionTypes"

// Create New Contract
export const createNewContract = (contractData, specFiles = []) => ({
  type: CREATE_NEW_CONTRACT,
  payload: { contractData, specFiles },
})

export const createNewContractSuccessful = (contract) => ({
  type: CREATE_NEW_CONTRACT_SUCCESSFUL,
  payload: contract,
})

export const createNewContractFailed = (error) => ({
  type: CREATE_NEW_CONTRACT_FAILED,
  payload: error,
})

export const clearCreateContractState = () => ({
  type: CLEAR_CREATE_CONTRACT_STATE,
})

// Get Users By Entity IDs
export const getUsersByEntityIds = (entityIds, fieldType) => ({
  type: GET_USERS_BY_ENTITY_IDS,
  payload: { entityIds, fieldType },
})

export const getUsersByEntityIdsSuccessful = (users, fieldType) => ({
  type: GET_USERS_BY_ENTITY_IDS_SUCCESSFUL,
  payload: { users, fieldType },
})

export const getUsersByEntityIdsFailed = (error) => ({
  type: GET_USERS_BY_ENTITY_IDS_FAILED,
  payload: error,
})
