import { takeEvery, fork, put, all, call } from "redux-saga/effects"

import { REQUEST_UPLOAD_PRESIGN } from "./actionTypes"

import {
  requestUploadPresignSuccessful,
  requestUploadPresignFailed,
} from "./actions"

import { postJwtUploadPresign } from "../../../helpers/fakebackend_helper"

// Request Upload Presign
function* requestUploadPresign({ payload }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(postJwtUploadPresign, payload)
      yield put(requestUploadPresignSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.error) ||
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(requestUploadPresignFailed(errMsg))
  }
}

export function* watchRequestUploadPresign() {
  yield takeEvery(REQUEST_UPLOAD_PRESIGN, requestUploadPresign)
}

function* uploadPresignSaga() {
  yield all([fork(watchRequestUploadPresign)])
}

export default uploadPresignSaga
