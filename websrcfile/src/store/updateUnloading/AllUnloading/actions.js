import {
  GET_ALL_CONTRACT_UNLOADING,
  GET_ALL_CONTRACT_UNLOADING_SUCCESSFUL,
  GET_ALL_CONTRACT_UNLOADING_FAILED,
  CLEAR_ALL_CONTRACT_UNLOADING_STATE,
} from "./actionTypes"

export const getAllContractUnloading = () => ({
  type: GET_ALL_CONTRACT_UNLOADING,
})

export const getAllContractUnloadingSuccessful = (unloadingList) => ({
  type: GET_ALL_CONTRACT_UNLOADING_SUCCESSFUL,
  payload: unloadingList,
})

export const getAllContractUnloadingFailed = (error) => ({
  type: GET_ALL_CONTRACT_UNLOADING_FAILED,
  payload: error,
})

export const clearAllContractUnloadingState = () => ({
  type: CLEAR_ALL_CONTRACT_UNLOADING_STATE,
})
