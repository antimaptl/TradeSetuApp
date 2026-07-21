import { takeEvery, fork, put, all, call } from "redux-saga/effects"

import { 
  GET_GENERIC_COMMODITY_LIST,
  ADD_USER_COMMODITY,
} from "./addCommodity/actionTypes"

import { 
  getGenericCommodityListSuccessful,
  getGenericCommodityListFailed,
  addUserCommoditySuccessful,
  addUserCommodityFailed,
} from "./addCommodity/actions"

import {
  getJwtGenericCommodityList,
  postJwtUserCommodity,
} from "../../helpers/fakebackend_helper"

// Get Generic Commodity List
function* getGenericCommodityList() {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtGenericCommodityList)
      yield put(getGenericCommodityListSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(getGenericCommodityListFailed(errMsg))
  }
}

// Add User Commodity
function* addUserCommodity({ payload: { commodity } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(postJwtUserCommodity, commodity)
      yield put(addUserCommoditySuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(addUserCommodityFailed(errMsg))
  }
}

export function* watchGetGenericCommodityList() {
  yield takeEvery(GET_GENERIC_COMMODITY_LIST, getGenericCommodityList)
}

export function* watchAddUserCommodity() {
  yield takeEvery(ADD_USER_COMMODITY, addUserCommodity)
}

function* commoditySaga() {
  yield all([
    fork(watchGetGenericCommodityList),
    fork(watchAddUserCommodity),
  ])
}

export default commoditySaga
