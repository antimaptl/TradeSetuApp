import { call, put, takeEvery } from "redux-saga/effects"
import {
  SUBMIT_REJECT_CONSIGNMENT,
  GET_ALL_REJECTED_CONSIGNMENTS,
  SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE,
  SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION,
} from "./actionTypes"
import {
  submitRejectConsignmentSuccessful,
  submitRejectConsignmentFailed,
  getAllRejectedConsignmentsSuccess,
  getAllRejectedConsignmentsFailed,
  submitRejectConsignmentSellerResponseSuccess,
  submitRejectConsignmentSellerResponseFailed,
  submitRejectConsignmentBuyerRevisionSuccess,
  submitRejectConsignmentBuyerRevisionFailed,
} from "./actions"
import {
  postJwtSubmitRejectConsignment,
  getAllJwtRejectedConsignments,
  postJwtRejectConsignmentSellerResponse,
  postJwtRejectConsignmentBuyerRevision,
} from "helpers/fakebackend_helper"

function* submitRejectConsignmentSaga({ payload }) {
  try {
    const { unloadingId, rejectionData } = payload
    if (!unloadingId) throw new Error("Unloading ID is required")
    const response = yield call(postJwtSubmitRejectConsignment, unloadingId, rejectionData)
    yield put(submitRejectConsignmentSuccessful(response))
  } catch (error) {
    yield put(submitRejectConsignmentFailed(error?.response?.data?.message || error?.message || "Failed to submit rejection"))
  }
}

function* getAllRejectedConsignmentsSaga({ payload }) {
  try {
    const { unloadingId } = payload
    const response = yield call(getAllJwtRejectedConsignments, unloadingId)
    yield put(getAllRejectedConsignmentsSuccess(response))
  } catch (error) {
    yield put(getAllRejectedConsignmentsFailed(error?.response?.data?.message || error?.message || "Failed to fetch rejections"))
  }
}

function* rejectConsignmentSellerResponseSaga({ payload }) {
  try {
    const { unloadingId, rejectionId, response } = payload
    const res = yield call(postJwtRejectConsignmentSellerResponse, unloadingId, rejectionId, response)
    yield put(submitRejectConsignmentSellerResponseSuccess(res))
  } catch (error) {
    yield put(submitRejectConsignmentSellerResponseFailed(error?.response?.data?.message || error?.message || "Failed to submit seller response"))
  }
}

function* rejectConsignmentBuyerRevisionSaga({ payload }) {
  try {
    const { unloadingId, rejectionId, revisionData } = payload
    const res = yield call(postJwtRejectConsignmentBuyerRevision, unloadingId, rejectionId, revisionData)
    yield put(submitRejectConsignmentBuyerRevisionSuccess(res))
  } catch (error) {
    yield put(submitRejectConsignmentBuyerRevisionFailed(error?.response?.data?.message || error?.message || "Failed to submit revision"))
  }
}

function* rejectConsignmentSagaWatcher() {
  yield takeEvery(SUBMIT_REJECT_CONSIGNMENT, submitRejectConsignmentSaga)
  yield takeEvery(GET_ALL_REJECTED_CONSIGNMENTS, getAllRejectedConsignmentsSaga)
  yield takeEvery(SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE, rejectConsignmentSellerResponseSaga)
  yield takeEvery(SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION, rejectConsignmentBuyerRevisionSaga)
}

export default rejectConsignmentSagaWatcher
