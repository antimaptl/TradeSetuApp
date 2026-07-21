import { call, put, takeEvery } from "redux-saga/effects"
import {
  SEARCH_CONTRACTS,
  CHECK_CONTRACT_LOADING,
  SUBMIT_CANCELLATION_REQUEST,
} from "./actionTypes"
import {
  searchContractsSuccessful,
  searchContractsFailed,
  checkContractLoadingSuccess,
  checkContractLoadingFailed,
  submitCancellationRequestSuccess,
  submitCancellationRequestFailed,
} from "./actions"
import {
  getJwtSearchContracts,
  getJwtContractLoadingByContract,
  postJwtContractCancellationRequest,
} from "helpers/fakebackend_helper"

// Search contracts saga
function* searchContractsSaga({ payload: searchParams }) {
  try {
    const queryParams = new URLSearchParams()
    if (searchParams.seller) queryParams.append("seller_name", searchParams.seller)
    if (searchParams.buyer) queryParams.append("buyer_name", searchParams.buyer)
    if (searchParams.commodity) queryParams.append("commodity", searchParams.commodity)
    if (searchParams.price) queryParams.append("price", searchParams.price)
    if (searchParams.contractno) queryParams.append("contract_number", searchParams.contractno)
    if (searchParams.contractDeliveryStartDate) queryParams.append("delivery_start_date", searchParams.contractDeliveryStartDate)
    if (searchParams.contractDeliveryendDate) queryParams.append("delivery_end_date", searchParams.contractDeliveryendDate)
    const queryString = queryParams.toString()
    const response = yield call(getJwtSearchContracts, queryString)
    yield put(searchContractsSuccessful(response))
  } catch (error) {
    yield put(searchContractsFailed(error.response?.data?.message || error.message))
  }
}

// Check contract loading before cancellation
function* checkContractLoadingSaga({ payload: contractId }) {
  try {
    const response = yield call(getJwtContractLoadingByContract, contractId)
    yield put(checkContractLoadingSuccess(response.data || response))
  } catch (error) {
    yield put(checkContractLoadingFailed(error.response?.data?.message || error.message || "Failed to check contract loading"))
  }
}

// Submit cancellation request
function* submitCancellationRequestSaga({ payload: cancellationData }) {
  try {
    const response = yield call(postJwtContractCancellationRequest, cancellationData)
    yield put(submitCancellationRequestSuccess(response.data || response))
  } catch (error) {
    yield put(submitCancellationRequestFailed(error.response?.data?.message || error.message || "Failed to submit cancellation request"))
  }
}

function* cancelContractSaga() {
  yield takeEvery(SEARCH_CONTRACTS, searchContractsSaga)
  yield takeEvery(CHECK_CONTRACT_LOADING, checkContractLoadingSaga)
  yield takeEvery(SUBMIT_CANCELLATION_REQUEST, submitCancellationRequestSaga)
}

export default cancelContractSaga
