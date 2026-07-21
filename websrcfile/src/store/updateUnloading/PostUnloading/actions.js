import {
  SUBMIT_POST_UNLOADING,
  SUBMIT_POST_UNLOADING_SUCCESSFUL,
  SUBMIT_POST_UNLOADING_FAILED,
  CLEAR_POST_UNLOADING_STATE,
  GET_POST_UNLOADING_DETAIL,
  GET_POST_UNLOADING_DETAIL_SUCCESS,
  GET_POST_UNLOADING_DETAIL_FAILED,
  SUBMIT_POST_UNLOADING_SELLER_RESPONSE,
  SUBMIT_POST_UNLOADING_SELLER_RESPONSE_SUCCESS,
  SUBMIT_POST_UNLOADING_SELLER_RESPONSE_FAILED,
  SUBMIT_POST_UNLOADING_LIABILITY_CHOICE,
  SUBMIT_POST_UNLOADING_LIABILITY_CHOICE_SUCCESS,
  SUBMIT_POST_UNLOADING_LIABILITY_CHOICE_FAILED,
  SUBMIT_POST_UNLOADING_FINAL_REPORT,
  SUBMIT_POST_UNLOADING_FINAL_REPORT_SUCCESS,
  SUBMIT_POST_UNLOADING_FINAL_REPORT_FAILED,
  SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE,
  SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE_SUCCESS,
  SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE_FAILED,
} from "./actionTypes"

export const submitPostUnloading = (unloadingId, postData) => ({
  type: SUBMIT_POST_UNLOADING,
  payload: { unloadingId, postData },
})

export const submitPostUnloadingSuccessful = response => ({
  type: SUBMIT_POST_UNLOADING_SUCCESSFUL,
  payload: response,
})

export const submitPostUnloadingFailed = error => ({
  type: SUBMIT_POST_UNLOADING_FAILED,
  payload: error,
})

export const clearPostUnloadingState = () => ({
  type: CLEAR_POST_UNLOADING_STATE,
})

export const getPostUnloadingDetail = (unloadingId) => ({
  type: GET_POST_UNLOADING_DETAIL,
  payload: { unloadingId },
})

export const getPostUnloadingDetailSuccess = (detail) => ({
  type: GET_POST_UNLOADING_DETAIL_SUCCESS,
  payload: detail,
})

export const getPostUnloadingDetailFailed = (error) => ({
  type: GET_POST_UNLOADING_DETAIL_FAILED,
  payload: error,
})

export const submitPostUnloadingSellerResponse = (unloadingId, response) => ({
  type: SUBMIT_POST_UNLOADING_SELLER_RESPONSE,
  payload: { unloadingId, response },
})

export const submitPostUnloadingSellerResponseSuccess = (detail) => ({
  type: SUBMIT_POST_UNLOADING_SELLER_RESPONSE_SUCCESS,
  payload: detail,
})

export const submitPostUnloadingSellerResponseFailed = (error) => ({
  type: SUBMIT_POST_UNLOADING_SELLER_RESPONSE_FAILED,
  payload: error,
})

export const submitPostUnloadingLiabilityChoice = (unloadingId, choiceData) => ({
  type: SUBMIT_POST_UNLOADING_LIABILITY_CHOICE,
  payload: { unloadingId, choiceData },
})

export const submitPostUnloadingLiabilityChoiceSuccess = (detail) => ({
  type: SUBMIT_POST_UNLOADING_LIABILITY_CHOICE_SUCCESS,
  payload: detail,
})

export const submitPostUnloadingLiabilityChoiceFailed = (error) => ({
  type: SUBMIT_POST_UNLOADING_LIABILITY_CHOICE_FAILED,
  payload: error,
})

export const submitPostUnloadingFinalReport = (unloadingId, finalReportData) => ({
  type: SUBMIT_POST_UNLOADING_FINAL_REPORT,
  payload: { unloadingId, finalReportData },
})

export const submitPostUnloadingFinalReportSuccess = (detail) => ({
  type: SUBMIT_POST_UNLOADING_FINAL_REPORT_SUCCESS,
  payload: detail,
})

export const submitPostUnloadingFinalReportFailed = (error) => ({
  type: SUBMIT_POST_UNLOADING_FINAL_REPORT_FAILED,
  payload: error,
})

export const submitPostUnloadingClaimHeadResponse = (unloadingId, headId, responseData) => ({
  type: SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE,
  payload: { unloadingId, headId, responseData },
})

export const submitPostUnloadingClaimHeadResponseSuccess = (detail) => ({
  type: SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE_SUCCESS,
  payload: detail,
})

export const submitPostUnloadingClaimHeadResponseFailed = (error) => ({
  type: SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE_FAILED,
  payload: error,
})
