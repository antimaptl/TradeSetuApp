import {
  GET_ALL_USER_COMMODITIES,
  GET_ALL_USER_COMMODITIES_SUCCESSFUL,
  GET_ALL_USER_COMMODITIES_FAILED,
  UPDATE_USER_COMMODITY,
  UPDATE_USER_COMMODITY_SUCCESSFUL,
  UPDATE_USER_COMMODITY_FAILED,
  DELETE_USER_COMMODITY,
  DELETE_USER_COMMODITY_SUCCESSFUL,
  DELETE_USER_COMMODITY_FAILED,
} from "./actionTypes"

// Get All User Commodities
export const getAllUserCommodities = () => {
  return {
    type: GET_ALL_USER_COMMODITIES,
  }
}

export const getAllUserCommoditiesSuccessful = commodities => {
  return {
    type: GET_ALL_USER_COMMODITIES_SUCCESSFUL,
    payload: commodities,
  }
}

export const getAllUserCommoditiesFailed = error => {
  return {
    type: GET_ALL_USER_COMMODITIES_FAILED,
    payload: error,
  }
}

// Update User Commodity
export const updateUserCommodity = commodity => {
  return {
    type: UPDATE_USER_COMMODITY,
    payload: { commodity },
  }
}

export const updateUserCommoditySuccessful = commodity => {
  return {
    type: UPDATE_USER_COMMODITY_SUCCESSFUL,
    payload: commodity,
  }
}

export const updateUserCommodityFailed = error => {
  return {
    type: UPDATE_USER_COMMODITY_FAILED,
    payload: error,
  }
}

// Delete User Commodity
export const deleteUserCommodity = commodityId => {
  return {
    type: DELETE_USER_COMMODITY,
    payload: { commodityId },
  }
}

export const deleteUserCommoditySuccessful = commodityId => {
  return {
    type: DELETE_USER_COMMODITY_SUCCESSFUL,
    payload: commodityId,
  }
}

export const deleteUserCommodityFailed = error => {
  return {
    type: DELETE_USER_COMMODITY_FAILED,
    payload: error,
  }
}
