import { call, put, takeEvery } from "redux-saga/effects"
import {
  SUBMIT_POST_UNLOADING,
  GET_POST_UNLOADING_DETAIL,
  SUBMIT_POST_UNLOADING_SELLER_RESPONSE,
  SUBMIT_POST_UNLOADING_LIABILITY_CHOICE,
  SUBMIT_POST_UNLOADING_FINAL_REPORT,
  SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE,
} from "./actionTypes"
import {
  submitPostUnloadingSuccessful,
  submitPostUnloadingFailed,
  getPostUnloadingDetailSuccess,
  getPostUnloadingDetailFailed,
  submitPostUnloadingSellerResponseSuccess,
  submitPostUnloadingSellerResponseFailed,
  submitPostUnloadingLiabilityChoiceSuccess,
  submitPostUnloadingLiabilityChoiceFailed,
  submitPostUnloadingFinalReportSuccess,
  submitPostUnloadingFinalReportFailed,
  submitPostUnloadingClaimHeadResponseSuccess,
  submitPostUnloadingClaimHeadResponseFailed,
} from "./actions"
import {
  postJwtSubmitPostUnloading,
  getJwtPostUnloadingDetail,
  postJwtPostUnloadingSellerResponse,
  postJwtPostUnloadingLiabilityChoice,
  postJwtPostUnloadingFinalReport,
  postJwtPostUnloadingClaimHeadSellerResponse,
} from "helpers/fakebackend_helper"

function* submitPostUnloadingSaga({ payload }) {
  try {
    const { unloadingId, postData } = payload
    if (!unloadingId) throw new Error("Unloading ID is required but was not provided")
    const response = yield call(postJwtSubmitPostUnloading, unloadingId, postData)
    yield put(submitPostUnloadingSuccessful(response))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to submit post-unloading details"
    yield put(submitPostUnloadingFailed(errorMessage))
  }
}

function* getPostUnloadingDetailSaga({ payload }) {
  try {
    const { unloadingId } = payload
    const response = yield call(getJwtPostUnloadingDetail, unloadingId)
    yield put(getPostUnloadingDetailSuccess(response))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to fetch post-unloading detail"
    yield put(getPostUnloadingDetailFailed(errorMessage))
  }
}

function* submitPostUnloadingSellerResponseSaga({ payload }) {
  try {
    const { unloadingId, response } = payload
    const res = yield call(postJwtPostUnloadingSellerResponse, unloadingId, response)
    yield put(submitPostUnloadingSellerResponseSuccess(res))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to submit seller response"
    yield put(submitPostUnloadingSellerResponseFailed(errorMessage))
  }
}

function* submitPostUnloadingLiabilityChoiceSaga({ payload }) {
  try {
    const { unloadingId, choiceData } = payload
    const res = yield call(postJwtPostUnloadingLiabilityChoice, unloadingId, choiceData)
    yield put(submitPostUnloadingLiabilityChoiceSuccess(res))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to submit seller liability choice"
    yield put(submitPostUnloadingLiabilityChoiceFailed(errorMessage))
  }
}

function* submitPostUnloadingFinalReportSaga({ payload }) {
  try {
    const { unloadingId, finalReportData } = payload
    const res = yield call(postJwtPostUnloadingFinalReport, unloadingId, finalReportData)
    yield put(submitPostUnloadingFinalReportSuccess(res))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to submit final report"
    yield put(submitPostUnloadingFinalReportFailed(errorMessage))
  }
}

function* submitPostUnloadingClaimHeadResponseSaga({ payload }) {
  try {
    const { unloadingId, headId, responseData } = payload
    const res = yield call(postJwtPostUnloadingClaimHeadSellerResponse, unloadingId, headId, responseData)
    yield put(submitPostUnloadingClaimHeadResponseSuccess(res))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to submit claim head response"
    yield put(submitPostUnloadingClaimHeadResponseFailed(errorMessage))
  }
}

function* postUnloadingSagaWatcher() {
  yield takeEvery(SUBMIT_POST_UNLOADING, submitPostUnloadingSaga)
  yield takeEvery(GET_POST_UNLOADING_DETAIL, getPostUnloadingDetailSaga)
  yield takeEvery(SUBMIT_POST_UNLOADING_SELLER_RESPONSE, submitPostUnloadingSellerResponseSaga)
  yield takeEvery(SUBMIT_POST_UNLOADING_LIABILITY_CHOICE, submitPostUnloadingLiabilityChoiceSaga)
  yield takeEvery(SUBMIT_POST_UNLOADING_FINAL_REPORT, submitPostUnloadingFinalReportSaga)
  yield takeEvery(SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE, submitPostUnloadingClaimHeadResponseSaga)
}

export default postUnloadingSagaWatcher
