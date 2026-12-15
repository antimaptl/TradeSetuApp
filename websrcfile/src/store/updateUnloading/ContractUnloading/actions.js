import {
  CREATE_CONTRACT_UNLOADING,
  CREATE_CONTRACT_UNLOADING_SUCCESSFUL,
  CREATE_CONTRACT_UNLOADING_FAILED,
  SUBMIT_PRE_UNLOADING,
  SUBMIT_PRE_UNLOADING_SUCCESSFUL,
  SUBMIT_PRE_UNLOADING_FAILED,
  GET_PRE_UNLOADING_DETAIL,
  GET_PRE_UNLOADING_DETAIL_SUCCESS,
  GET_PRE_UNLOADING_DETAIL_FAILED,
  SUBMIT_PRE_UNLOADING_SELLER_RESPONSE,
  SUBMIT_PRE_UNLOADING_SELLER_RESPONSE_SUCCESS,
  SUBMIT_PRE_UNLOADING_SELLER_RESPONSE_FAILED,
  UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO,
  UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO_SUCCESS,
  UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO_FAILED,
  CLEAR_CONTRACT_UNLOADING_STATE,
} from "./actionTypes"

// Create Contract Unloading
export const createContractUnloading = (unloadingData) => ({
  type: CREATE_CONTRACT_UNLOADING,
  payload: unloadingData,
})

export const createContractUnloadingSuccessful = (unloadingRecord) => ({
  type: CREATE_CONTRACT_UNLOADING_SUCCESSFUL,
  payload: unloadingRecord,
})

export const createContractUnloadingFailed = (error) => ({
  type: CREATE_CONTRACT_UNLOADING_FAILED,
  payload: error,
})

// Submit Pre-Unloading (Buyer)
export const submitPreUnloading = (unloadingId, preUnloadingData) => ({
  type: SUBMIT_PRE_UNLOADING,
  payload: { unloadingId, preUnloadingData },
})

export const submitPreUnloadingSuccessful = (response) => ({
  type: SUBMIT_PRE_UNLOADING_SUCCESSFUL,
  payload: response,
})

export const submitPreUnloadingFailed = (error) => ({
  type: SUBMIT_PRE_UNLOADING_FAILED,
  payload: error,
})

// Get Pre-Unloading Detail
export const getPreUnloadingDetail = (unloadingId) => ({
  type: GET_PRE_UNLOADING_DETAIL,
  payload: { unloadingId },
})

export const getPreUnloadingDetailSuccess = (detail) => ({
  type: GET_PRE_UNLOADING_DETAIL_SUCCESS,
  payload: detail,
})

export const getPreUnloadingDetailFailed = (error) => ({
  type: GET_PRE_UNLOADING_DETAIL_FAILED,
  payload: error,
})

// Seller Response to Pre-Unloading
export const submitPreUnloadingSellerResponse = (unloadingId, response) => ({
  type: SUBMIT_PRE_UNLOADING_SELLER_RESPONSE,
  payload: { unloadingId, response },
})

export const submitPreUnloadingSellerResponseSuccess = (detail) => ({
  type: SUBMIT_PRE_UNLOADING_SELLER_RESPONSE_SUCCESS,
  payload: detail,
})

export const submitPreUnloadingSellerResponseFailed = (error) => ({
  type: SUBMIT_PRE_UNLOADING_SELLER_RESPONSE_FAILED,
  payload: error,
})

// Buyer Upload Sampling Video
export const uploadPreUnloadingSamplingVideo = (unloadingId, videoData) => ({
  type: UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO,
  payload: { unloadingId, videoData },
})

export const uploadPreUnloadingSamplingVideoSuccess = (detail) => ({
  type: UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO_SUCCESS,
  payload: detail,
})

export const uploadPreUnloadingSamplingVideoFailed = (error) => ({
  type: UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO_FAILED,
  payload: error,
})

// Clear State
export const clearContractUnloadingState = () => ({
  type: CLEAR_CONTRACT_UNLOADING_STATE,
})
