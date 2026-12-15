import { call, put, takeEvery } from "redux-saga/effects"
import { GET_ALL_CONTRACT_UNLOADING } from "./actionTypes"
import {
  getAllContractUnloadingSuccessful,
  getAllContractUnloadingFailed,
} from "./actions"
import { getJwtAllContractUnloading } from "helpers/fakebackend_helper"

function* getAllContractUnloadingSaga() {
  try {
    const response = yield call(getJwtAllContractUnloading)
    yield put(getAllContractUnloadingSuccessful(response))
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || "Failed to fetch contract unloading records"
    yield put(getAllContractUnloadingFailed(errorMessage))
  }
}

function* allUnloadingSagaWatcher() {
  yield takeEvery(GET_ALL_CONTRACT_UNLOADING, getAllContractUnloadingSaga)
}

export default allUnloadingSagaWatcher
