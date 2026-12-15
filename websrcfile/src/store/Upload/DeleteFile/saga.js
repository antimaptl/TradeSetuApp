import { takeEvery, fork, put, all, call } from "redux-saga/effects"

import { DELETE_UPLOAD_FILE } from "./actionTypes"

import {
  deleteUploadFileSuccessful,
  deleteUploadFileFailed,
} from "./actions"

import { deleteJwtUploadFile } from "../../../helpers/fakebackend_helper"

// Delete Upload File
function* deleteUploadFile({ payload: { key } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      yield call(deleteJwtUploadFile, { key })
      yield put(deleteUploadFileSuccessful())
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.error) ||
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(deleteUploadFileFailed(errMsg))
  }
}

export function* watchDeleteUploadFile() {
  yield takeEvery(DELETE_UPLOAD_FILE, deleteUploadFile)
}

function* uploadDeleteFileSaga() {
  yield all([fork(watchDeleteUploadFile)])
}

export default uploadDeleteFileSaga
