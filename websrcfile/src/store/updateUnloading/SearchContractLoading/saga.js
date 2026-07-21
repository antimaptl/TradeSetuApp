import { call, put, takeEvery } from "redux-saga/effects"
import { SEARCH_CONTRACT_LOADING_BY_TRUCK } from "./actionTypes"
import {
  searchContractLoadingByTruckSuccessful,
  searchContractLoadingByTruckFailed,
} from "./actions"
import { getJwtSearchContractLoadingByTruck } from "helpers/fakebackend_helper"

// Search contract loading by truck number saga
function* searchContractLoadingByTruckSaga({ payload: truckNo }) {
  try {
    const response = yield call(getJwtSearchContractLoadingByTruck, truckNo)
    yield put(searchContractLoadingByTruckSuccessful(response))
  } catch (error) {
    yield put(searchContractLoadingByTruckFailed(error.response?.data?.message || error.message))
  }
}

function* searchContractLoadingSagaWatcher() {
  yield takeEvery(SEARCH_CONTRACT_LOADING_BY_TRUCK, searchContractLoadingByTruckSaga)
}

export default searchContractLoadingSagaWatcher
