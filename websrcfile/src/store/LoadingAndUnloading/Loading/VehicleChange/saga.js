import { call, put, takeEvery } from "redux-saga/effects"
import { VEHICLE_CHANGE } from "./actionTypes"
import {
  vehicleChangeSuccessful,
  vehicleChangeFailed,
} from "./actions"
import { postJwtVehicleChange } from "helpers/fakebackend_helper"

// Vehicle change saga
function* vehicleChangeSaga({ payload: { loadingId, vehicleChangeData } }) {
  try {
    const response = yield call(postJwtVehicleChange, loadingId, vehicleChangeData)
    yield put(vehicleChangeSuccessful(response))
  } catch (error) {
    yield put(vehicleChangeFailed(error.response?.data?.message || error.message))
  }
}

function* vehicleChangeSagaWatcher() {
  yield takeEvery(VEHICLE_CHANGE, vehicleChangeSaga)
}

export default vehicleChangeSagaWatcher
