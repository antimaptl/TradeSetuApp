import { call, put, takeLatest } from "redux-saga/effects"
import { GET_AMEND_REQUESTS, RESPOND_AMENDMENT } from "./actionTypes"
import {
  getAmendRequestsSuccess,
  getAmendRequestsFailed,
  respondAmendmentSuccess,
  respondAmendmentFailed,
} from "./actions"
import {
  getJwtMyPendingAmendRequests,
  putJwtRespondAmendmentRequest,
} from "helpers/fakebackend_helper"

function* getAmendRequestsSaga() {
  try {
    const response = yield call(getJwtMyPendingAmendRequests)
    yield put(getAmendRequestsSuccess(response))
  } catch (error) {
    yield put(getAmendRequestsFailed(error.response?.data?.message || error.message || "Failed to fetch amendment requests"))
  }
}

function* respondAmendmentSaga({ payload }) {
  try {
    const response = yield call(putJwtRespondAmendmentRequest, payload)
    yield put(respondAmendmentSuccess(response.data || response))
  } catch (error) {
    yield put(respondAmendmentFailed(error.response?.data?.message || error.message || "Failed to respond to amendment"))
  }
}

function* AmendRequestsSaga() {
  yield takeLatest(GET_AMEND_REQUESTS, getAmendRequestsSaga)
  yield takeLatest(RESPOND_AMENDMENT, respondAmendmentSaga)
}

export default AmendRequestsSaga
