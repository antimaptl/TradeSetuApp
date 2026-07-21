import { takeEvery, fork, put, all, call } from "redux-saga/effects"

import { ADD_ENTITY } from "./actionTypes"
import { addEntitySuccessful, addEntityFailed } from "./actions"

import { postJwtAddEntity } from "../../../helpers/fakebackend_helper"

function* addEntity({ payload: { entity } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(postJwtAddEntity, entity)
      yield put(addEntitySuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(addEntityFailed(errMsg))
  }
}

export function* watchAddEntity() {
  yield takeEvery(ADD_ENTITY, addEntity)
}

function* addEntitySaga() {
  yield all([fork(watchAddEntity)])
}

export default addEntitySaga
