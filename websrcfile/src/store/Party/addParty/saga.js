import { call, put, takeEvery, all, fork } from "redux-saga/effects"
import {
  GET_PARTY_SEARCH,
  ADD_PARTY,
} from "./actionTypes"
import {
  getPartySearchSuccessful,
  getPartySearchFailed,
  addPartySuccessful,
  addPartyFailed,
} from "./actions"
import { getJwtSearchParty, postJwtAddParty } from "../../../helpers/fakebackend_helper"

// Search Parties
function* searchParty({ payload: { query } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtSearchParty, query)
      yield put(getPartySearchSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(getPartySearchFailed(errMsg))
  }
}

// Add Party
function* addParty({ payload: { party } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(postJwtAddParty, party)
      yield put(addPartySuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(addPartyFailed(errMsg))
  }
}

export function* watchSearchParty() {
  yield takeEvery(GET_PARTY_SEARCH, searchParty)
}

export function* watchAddParty() {
  yield takeEvery(ADD_PARTY, addParty)
}

function* partySaga() {
  yield all([fork(watchSearchParty), fork(watchAddParty)])
}

export default partySaga
