import { call, put, takeEvery } from "redux-saga/effects"
import {
  SUBMIT_INTERIM_UNLOADING,
  GET_ALL_INTERIM_REPORTS,
  SUBMIT_INTERIM_REPORT_SELLER_RESPONSE,
  UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO,
} from "./actionTypes"
import {
  submitInterimUnloadingSuccessful,
  submitInterimUnloadingFailed,
  getAllInterimReportsSuccess,
  getAllInterimReportsFailed,
  submitInterimReportSellerResponseSuccess,
  submitInterimReportSellerResponseFailed,
  uploadInterimReportSamplingVideoSuccess,
  uploadInterimReportSamplingVideoFailed,
} from "./actions"
import {
  postJwtSubmitInterimUnloading,
  getAllJwtInterimReports,
  postJwtInterimReportSellerResponse,
  postJwtInterimReportSamplingVideo,
} from "helpers/fakebackend_helper"

// Submit Interim Unloading (Buyer adds new report)
function* submitInterimUnloadingSaga({ payload }) {
  try {
    const { unloadingId, interimData } = payload
    if (!unloadingId) throw new Error("Unloading ID is required but was not provided")
    const response = yield call(postJwtSubmitInterimUnloading, unloadingId, interimData)
    yield put(submitInterimUnloadingSuccessful(response))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to submit interim report"
    if (error?.response?.status === 404) {
      yield put(submitInterimUnloadingFailed("Backend endpoint not found. Please ensure POST /contract-unloading/:id/interim-report is implemented"))
    } else {
      yield put(submitInterimUnloadingFailed(errorMessage))
    }
  }
}

// Get All Interim Reports
function* getAllInterimReportsSaga({ payload }) {
  try {
    const { unloadingId } = payload
    const response = yield call(getAllJwtInterimReports, unloadingId)
    const reports = Array.isArray(response) ? response : (response?.interimReports || response?.data || [])
    yield put(getAllInterimReportsSuccess(reports))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to load interim reports"
    yield put(getAllInterimReportsFailed(errorMessage))
  }
}

// Seller Response to Interim Report
function* submitInterimReportSellerResponseSaga({ payload }) {
  try {
    const { unloadingId, reportId, response } = payload
    const apiResponse = yield call(postJwtInterimReportSellerResponse, unloadingId, reportId, { response })
    yield put(submitInterimReportSellerResponseSuccess(apiResponse))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to submit seller response"
    yield put(submitInterimReportSellerResponseFailed(errorMessage))
  }
}

// Buyer Upload Sampling Video (Interim Report)
function* uploadInterimReportSamplingVideoSaga({ payload }) {
  try {
    const { unloadingId, reportId, videoData } = payload
    const response = yield call(postJwtInterimReportSamplingVideo, unloadingId, reportId, videoData)
    yield put(uploadInterimReportSamplingVideoSuccess(response))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to upload sampling video"
    yield put(uploadInterimReportSamplingVideoFailed(errorMessage))
  }
}

function* interimUnloadingSagaWatcher() {
  yield takeEvery(SUBMIT_INTERIM_UNLOADING, submitInterimUnloadingSaga)
  yield takeEvery(GET_ALL_INTERIM_REPORTS, getAllInterimReportsSaga)
  yield takeEvery(SUBMIT_INTERIM_REPORT_SELLER_RESPONSE, submitInterimReportSellerResponseSaga)
  yield takeEvery(UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO, uploadInterimReportSamplingVideoSaga)
}

export default interimUnloadingSagaWatcher
