import { call, put, takeEvery } from "redux-saga/effects"
import { GET_ALL_LOADINGS } from "./actionTypes"
import {
  getAllLoadingsSuccessful,
  getAllLoadingsFailed,
} from "./actions"
import { get } from "../../../../helpers/api_helper"

function* fetchAllLoadings() {
  try {
    const response = yield call(get, "/contract-loading/")
    yield put(getAllLoadingsSuccessful(response))
  } catch (error) {
    yield put(getAllLoadingsFailed(error.response?.data?.message || error.message))
  }
}

function* allLoadingsSaga() {
  yield takeEvery(GET_ALL_LOADINGS, fetchAllLoadings)
}

export default allLoadingsSaga
