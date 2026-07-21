import { call, put, takeEvery } from "redux-saga/effects"
import { UPDATE_LOADING_DOCUMENTS } from "./actionTypes"
import {
  updateLoadingDocumentsSuccessful,
  updateLoadingDocumentsFailed,
} from "./actions"
import { putJwtUpdateContractLoadingDocuments } from "helpers/fakebackend_helper"

// Update loading documents saga
function* updateLoadingDocumentsSaga({ payload: { loadingId, documentsData } }) {
  try {
    const response = yield call(putJwtUpdateContractLoadingDocuments, loadingId, documentsData)
    yield put(updateLoadingDocumentsSuccessful(response))
  } catch (error) {
    yield put(updateLoadingDocumentsFailed(error.response?.data?.message || error.message))
  }
}

function* updateLoadingDocumentsSagaWatcher() {
  yield takeEvery(UPDATE_LOADING_DOCUMENTS, updateLoadingDocumentsSaga)
}

export default updateLoadingDocumentsSagaWatcher
