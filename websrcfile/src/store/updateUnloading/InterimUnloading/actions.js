import {
  SUBMIT_INTERIM_UNLOADING,
  SUBMIT_INTERIM_UNLOADING_SUCCESSFUL,
  SUBMIT_INTERIM_UNLOADING_FAILED,
  GET_ALL_INTERIM_REPORTS,
  GET_ALL_INTERIM_REPORTS_SUCCESS,
  GET_ALL_INTERIM_REPORTS_FAILED,
  SUBMIT_INTERIM_REPORT_SELLER_RESPONSE,
  SUBMIT_INTERIM_REPORT_SELLER_RESPONSE_SUCCESS,
  SUBMIT_INTERIM_REPORT_SELLER_RESPONSE_FAILED,
  UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO,
  UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO_SUCCESS,
  UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO_FAILED,
  CLEAR_INTERIM_UNLOADING_STATE,
} from "./actionTypes"

export const submitInterimUnloading = (unloadingId, interimData) => ({
  type: SUBMIT_INTERIM_UNLOADING,
  payload: { unloadingId, interimData },
})

export const submitInterimUnloadingSuccessful = response => ({
  type: SUBMIT_INTERIM_UNLOADING_SUCCESSFUL,
  payload: response,
})

export const submitInterimUnloadingFailed = error => ({
  type: SUBMIT_INTERIM_UNLOADING_FAILED,
  payload: error,
})

// Get All Interim Reports
export const getAllInterimReports = (unloadingId) => ({
  type: GET_ALL_INTERIM_REPORTS,
  payload: { unloadingId },
})

export const getAllInterimReportsSuccess = (reports) => ({
  type: GET_ALL_INTERIM_REPORTS_SUCCESS,
  payload: reports,
})

export const getAllInterimReportsFailed = (error) => ({
  type: GET_ALL_INTERIM_REPORTS_FAILED,
  payload: error,
})

// Seller Response to Interim Report
export const submitInterimReportSellerResponse = (unloadingId, reportId, response) => ({
  type: SUBMIT_INTERIM_REPORT_SELLER_RESPONSE,
  payload: { unloadingId, reportId, response },
})

export const submitInterimReportSellerResponseSuccess = (report) => ({
  type: SUBMIT_INTERIM_REPORT_SELLER_RESPONSE_SUCCESS,
  payload: report,
})

export const submitInterimReportSellerResponseFailed = (error) => ({
  type: SUBMIT_INTERIM_REPORT_SELLER_RESPONSE_FAILED,
  payload: error,
})

// Buyer Upload Sampling Video (Interim Report)
export const uploadInterimReportSamplingVideo = (unloadingId, reportId, videoData) => ({
  type: UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO,
  payload: { unloadingId, reportId, videoData },
})

export const uploadInterimReportSamplingVideoSuccess = (report) => ({
  type: UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO_SUCCESS,
  payload: report,
})

export const uploadInterimReportSamplingVideoFailed = (error) => ({
  type: UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO_FAILED,
  payload: error,
})

export const clearInterimUnloadingState = () => ({
  type: CLEAR_INTERIM_UNLOADING_STATE,
})
