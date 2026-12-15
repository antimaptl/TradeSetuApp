import { call, put, takeEvery } from "redux-saga/effects"
import { GET_ALL_CONTRACTS } from "./actionTypes"
import {
  getAllContractsSuccessful,
  getAllContractsFailed,
} from "./actions"
import { getJwtAllContracts } from "../../../helpers/fakebackend_helper"

function* getAllContractsSaga() {
  try {
    const response = yield call(getJwtAllContracts)
    yield put(getAllContractsSuccessful(response))
  } catch (error) {
    yield put(getAllContractsFailed(error.response?.data?.message || error.message))
  }
}

function* allContractsSaga() {
  yield takeEvery(GET_ALL_CONTRACTS, getAllContractsSaga)
}

export default allContractsSaga
