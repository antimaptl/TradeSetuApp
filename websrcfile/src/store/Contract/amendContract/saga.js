import { call, put, takeEvery } from "redux-saga/effects"
import { SEARCH_AMEND_CONTRACTS, AMEND_CONTRACT, CHECK_AMEND_CONTRACT_LOADING } from "./actionTypes"
import {
  searchAmendContractsSuccessful,
  searchAmendContractsFailed,
  amendContractSuccessful,
  amendContractFailed,
  checkAmendContractLoadingSuccess,
  checkAmendContractLoadingFailed,
} from "./actions"
import {
  getJwtSearchContracts,
  postJwtContractAmendment,
  getJwtContractLoadingByContract,
} from "helpers/fakebackend_helper"

function* searchAmendContracts({ payload: searchParams }) {
  try {
    const queryString = new URLSearchParams(searchParams).toString()
    const response = yield call(getJwtSearchContracts, queryString)
    yield put(searchAmendContractsSuccessful(response))
  } catch (error) {
    yield put(searchAmendContractsFailed(error))
  }
}

function* checkAmendContractLoading({ payload: contractId }) {
  try {
    const response = yield call(getJwtContractLoadingByContract, contractId)
    yield put(checkAmendContractLoadingSuccess(response.data || response))
  } catch (error) {
    yield put(checkAmendContractLoadingFailed(error.response?.data?.message || error.message || "Failed to check contract loading"))
  }
}

function* amendContract({ payload: amendmentData }) {
  try {
    const response = yield call(postJwtContractAmendment, amendmentData)
    yield put(amendContractSuccessful(response))
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || "Failed to submit amendment"
    yield put(amendContractFailed(errorMessage))
  }
}

function* amendContractSaga() {
  yield takeEvery(SEARCH_AMEND_CONTRACTS, searchAmendContracts)
  yield takeEvery(CHECK_AMEND_CONTRACT_LOADING, checkAmendContractLoading)
  yield takeEvery(AMEND_CONTRACT, amendContract)
}

export default amendContractSaga
