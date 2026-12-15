import {
  GET_GENERIC_COMMODITY_LIST,
  GET_GENERIC_COMMODITY_LIST_SUCCESSFUL,
  GET_GENERIC_COMMODITY_LIST_FAILED,
  ADD_USER_COMMODITY,
  ADD_USER_COMMODITY_SUCCESSFUL,
  ADD_USER_COMMODITY_FAILED,
  CLEAR_COMMODITY_STATE,
} from "./actionTypes"

// Get Generic Commodity List
export const getGenericCommodityList = () => {
  return {
    type: GET_GENERIC_COMMODITY_LIST,
  }
}

export const getGenericCommodityListSuccessful = commodities => {
  return {
    type: GET_GENERIC_COMMODITY_LIST_SUCCESSFUL,
    payload: commodities,
  }
}

export const getGenericCommodityListFailed = error => {
  return {
    type: GET_GENERIC_COMMODITY_LIST_FAILED,
    payload: error,
  }
}

// Add User Commodity
export const addUserCommodity = commodity => {
  return {
    type: ADD_USER_COMMODITY,
    payload: { commodity },
  }
}

export const addUserCommoditySuccessful = commodity => {
  return {
    type: ADD_USER_COMMODITY_SUCCESSFUL,
    payload: commodity,
  }
}

export const addUserCommodityFailed = error => {
  return {
    type: ADD_USER_COMMODITY_FAILED,
    payload: error,
  }
}

// Clear Commodity State
export const clearCommodityState = () => {
  return {
    type: CLEAR_COMMODITY_STATE,
  }
}
