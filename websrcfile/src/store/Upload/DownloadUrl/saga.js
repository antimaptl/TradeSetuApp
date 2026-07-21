import { takeEvery, fork, put, all, call } from "redux-saga/effects"

import { GET_UPLOAD_DOWNLOAD_URL } from "./actionTypes"

import {
  getUploadDownloadUrlSuccessful,
  getUploadDownloadUrlFailed,
} from "./actions"

import { getJwtUploadDownloadUrl } from "../../../helpers/fakebackend_helper"

// Get Upload Download URL
function* getUploadDownloadUrl({ payload: { key, sensitive } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtUploadDownloadUrl, { key, sensitive })
      yield put(getUploadDownloadUrlSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.error) ||
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(getUploadDownloadUrlFailed(errMsg))
  }
}

export function* watchGetUploadDownloadUrl() {
  yield takeEvery(GET_UPLOAD_DOWNLOAD_URL, getUploadDownloadUrl)
}

function* uploadDownloadUrlSaga() {
  yield all([fork(watchGetUploadDownloadUrl)])
}

export default uploadDownloadUrlSaga
