import { takeEvery, fork, put, all, call } from "redux-saga/effects"

import { 
  GET_ALL_ENTITIES, 
  UPDATE_ENTITY, 
  DELETE_ENTITY 
} from "./actionTypes"

import { 
  getAllEntitiesSuccessful,
  getAllEntitiesFailed,
  updateEntitySuccessful,
  updateEntityFailed,
  deleteEntitySuccessful,
  deleteEntityFailed,
} from "./actions"

import {
  getJwtAllEntities,
  putJwtUpdateEntity,
  deleteJwtEntity,
} from "../../../helpers/fakebackend_helper"

// Get All Entities
function* getAllEntities() {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtAllEntities)
      yield put(getAllEntitiesSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(getAllEntitiesFailed(errMsg))
  }
}

// Update Entity
function* updateEntity({ payload: { entity } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(putJwtUpdateEntity, entity.id, entity)
      yield put(updateEntitySuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(updateEntityFailed(errMsg))
  }
}

// Delete Entity
function* deleteEntity({ payload: { entityId } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      yield call(deleteJwtEntity, entityId)
      yield put(deleteEntitySuccessful(entityId))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(deleteEntityFailed(errMsg))
  }
}

export function* watchGetAllEntities() {
  yield takeEvery(GET_ALL_ENTITIES, getAllEntities)
}

export function* watchUpdateEntity() {
  yield takeEvery(UPDATE_ENTITY, updateEntity)
}

export function* watchDeleteEntity() {
  yield takeEvery(DELETE_ENTITY, deleteEntity)
}

function* allEntitiesSaga() {
  yield all([
    fork(watchGetAllEntities),
    fork(watchUpdateEntity),
    fork(watchDeleteEntity),
  ])
}

export default allEntitiesSaga
