import { call, put, takeEvery } from "redux-saga/effects"
import {
  CREATE_CONTRACT_UNLOADING,
  SUBMIT_PRE_UNLOADING,
  GET_PRE_UNLOADING_DETAIL,
  SUBMIT_PRE_UNLOADING_SELLER_RESPONSE,
  UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO,
} from "./actionTypes"
import {
  createContractUnloadingSuccessful,
  createContractUnloadingFailed,
  submitPreUnloadingSuccessful,
  submitPreUnloadingFailed,
  getPreUnloadingDetailSuccess,
  getPreUnloadingDetailFailed,
  submitPreUnloadingSellerResponseSuccess,
  submitPreUnloadingSellerResponseFailed,
  uploadPreUnloadingSamplingVideoSuccess,
  uploadPreUnloadingSamplingVideoFailed,
} from "./actions"
import {
  postJwtCreateContractUnloading,
  postJwtSubmitPreUnloading,
  getJwtPreUnloadingDetail,
  postJwtPreUnloadingSellerResponse,
  postJwtPreUnloadingSamplingVideo,
} from "helpers/fakebackend_helper"

// Create Contract Unloading
function* createContractUnloadingSaga({ payload }) {
  try {
    const response = yield call(postJwtCreateContractUnloading, payload)
    
    let unloadingRecord = response?.contractUnloading || response?.data?.contractUnloading || response?.data || response
    
    if (!unloadingRecord?.id) {
      throw new Error("Response does not contain 'id' field")
    }
    
    yield put(createContractUnloadingSuccessful(unloadingRecord))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to create unloading record"
    if (error?.response?.status === 404) {
      yield put(createContractUnloadingFailed("Backend endpoint not found. Please ensure POST /contract-unloading/add is implemented"))
    } else {
      yield put(createContractUnloadingFailed(errorMessage))
    }
  }
}

// Submit Pre-Unloading (Buyer)
function* submitPreUnloadingSaga({ payload }) {
  try {
    const { unloadingId, preUnloadingData } = payload
    if (!unloadingId) throw new Error("Unloading ID is required but was not provided")
    const response = yield call(postJwtSubmitPreUnloading, unloadingId, preUnloadingData)
    yield put(submitPreUnloadingSuccessful(response))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to submit pre-unloading documents"
    if (error?.response?.status === 404) {
      yield put(submitPreUnloadingFailed("Backend endpoint not found. Please ensure POST /contract-unloading/:id/pre-unloading is implemented"))
    } else {
      yield put(submitPreUnloadingFailed(errorMessage))
    }
  }
}

// Get Pre-Unloading Detail
function* getPreUnloadingDetailSaga({ payload }) {
  try {
    const { unloadingId } = payload
    const response = yield call(getJwtPreUnloadingDetail, unloadingId)
    const detail = response?.preUnloadingDetail || response?.data || response
    yield put(getPreUnloadingDetailSuccess(detail))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to load pre-unloading detail"
    yield put(getPreUnloadingDetailFailed(errorMessage))
  }
}

// Seller Response to Pre-Unloading
function* submitPreUnloadingSellerResponseSaga({ payload }) {
  try {
    const { unloadingId, response } = payload
    const apiResponse = yield call(postJwtPreUnloadingSellerResponse, unloadingId, { response })
    yield put(submitPreUnloadingSellerResponseSuccess(apiResponse))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to submit seller response"
    yield put(submitPreUnloadingSellerResponseFailed(errorMessage))
  }
}

// Buyer Upload Sampling Video
function* uploadPreUnloadingSamplingVideoSaga({ payload }) {
  try {
    const { unloadingId, videoData } = payload
    const response = yield call(postJwtPreUnloadingSamplingVideo, unloadingId, videoData)
    yield put(uploadPreUnloadingSamplingVideoSuccess(response))
  } catch (error) {
    const errorMessage = error?.response?.data?.message || error?.message || "Failed to upload sampling video"
    yield put(uploadPreUnloadingSamplingVideoFailed(errorMessage))
  }
}

function* ContractUnloadingSaga() {
  yield takeEvery(CREATE_CONTRACT_UNLOADING, createContractUnloadingSaga)
  yield takeEvery(SUBMIT_PRE_UNLOADING, submitPreUnloadingSaga)
  yield takeEvery(GET_PRE_UNLOADING_DETAIL, getPreUnloadingDetailSaga)
  yield takeEvery(SUBMIT_PRE_UNLOADING_SELLER_RESPONSE, submitPreUnloadingSellerResponseSaga)
  yield takeEvery(UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO, uploadPreUnloadingSamplingVideoSaga)
}

export default ContractUnloadingSaga
