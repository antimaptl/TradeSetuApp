import {
  GET_ALL_LOADINGS,
  GET_ALL_LOADINGS_SUCCESSFUL,
  GET_ALL_LOADINGS_FAILED,
  CLEAR_ALL_LOADINGS_STATE,
} from "./actionTypes"

export const getAllLoadings = () => ({
  type: GET_ALL_LOADINGS,
})

export const getAllLoadingsSuccessful = (loadings) => ({
  type: GET_ALL_LOADINGS_SUCCESSFUL,
  payload: loadings,
})

export const getAllLoadingsFailed = (error) => ({
  type: GET_ALL_LOADINGS_FAILED,
  payload: error,
})

export const clearAllLoadingsState = () => ({
  type: CLEAR_ALL_LOADINGS_STATE,
})
