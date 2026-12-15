import {
  SEARCH_CONTRACT_LOADING_BY_TRUCK,
  SEARCH_CONTRACT_LOADING_BY_TRUCK_SUCCESSFUL,
  SEARCH_CONTRACT_LOADING_BY_TRUCK_FAILED,
  CLEAR_SEARCH_CONTRACT_LOADING_STATE,
} from "./actionTypes"

// Search contract loading by truck number
export const searchContractLoadingByTruck = (truckNo) => ({
  type: SEARCH_CONTRACT_LOADING_BY_TRUCK,
  payload: truckNo,
})

export const searchContractLoadingByTruckSuccessful = (loadings) => ({
  type: SEARCH_CONTRACT_LOADING_BY_TRUCK_SUCCESSFUL,
  payload: loadings,
})

export const searchContractLoadingByTruckFailed = (error) => ({
  type: SEARCH_CONTRACT_LOADING_BY_TRUCK_FAILED,
  payload: error,
})

export const clearSearchContractLoadingState = () => ({
  type: CLEAR_SEARCH_CONTRACT_LOADING_STATE,
})
