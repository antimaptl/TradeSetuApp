import { call, put, takeLatest } from "redux-saga/effects"
import { GET_CANCEL_REQUESTS, ACKNOWLEDGE_CANCELLATION } from "./actionTypes"
import {
  getCancelRequestsSuccess,
  getCancelRequestsFailed,
  acknowledgeCancellationSuccess,
  acknowledgeCancellationFailed,
} from "./actions"
import { getJwtMyPendingCancelRequests, putJwtAcknowledgeCancellation } from "helpers/fakebackend_helper"

function* getCancelRequestsSaga() {
  try {
    const response = yield call(getJwtMyPendingCancelRequests)
    yield put(getCancelRequestsSuccess(response))
  } catch (error) {
    yield put(getCancelRequestsFailed(error.response?.data?.message || error.message || "Failed to fetch cancel requests"))
  }
}

function* acknowledgeCancellationSaga({ payload }) {
  try {
    const response = yield call(putJwtAcknowledgeCancellation, payload)
    yield put(acknowledgeCancellationSuccess(response))
  } catch (error) {
    yield put(acknowledgeCancellationFailed(error.response?.data?.message || error.message || "Failed to acknowledge cancellation"))
  }
}

function* CancelRequestsSaga() {
  yield takeLatest(GET_CANCEL_REQUESTS, getCancelRequestsSaga)
  yield takeLatest(ACKNOWLEDGE_CANCELLATION, acknowledgeCancellationSaga)
}

export default CancelRequestsSaga
