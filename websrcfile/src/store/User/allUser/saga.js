import { takeEvery, fork, put, all, call } from "redux-saga/effects"

import { 
  GET_COMPANY_USERS, 
  UPDATE_COMPANY_USER, 
  DELETE_COMPANY_USER 
} from "./actionTypes"

import { 
  getCompanyUsersSuccessful,
  getCompanyUsersFailed,
  updateCompanyUserSuccessful,
  updateCompanyUserFailed,
  deleteCompanyUserSuccessful,
  deleteCompanyUserFailed,
} from "./actions"

import {
  getJwtCompanyUsers,
  putJwtUpdateCompanyUser,
  deleteJwtCompanyUser,
} from "../../../helpers/fakebackend_helper"

// Get Company Users
function* getCompanyUsers() {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtCompanyUsers)
      yield put(getCompanyUsersSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(getCompanyUsersFailed(errMsg))
  }
}

// Update Company User
function* updateCompanyUser({ payload: { user } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const userId = user._id || user.id;
      // Don't send _id or id in the body, only in URL
      const updateData = {
        name: user.name,
        email: user.email,
        role: user.role,
        associated_entities: user.associated_entities
      };
      const response = yield call(putJwtUpdateCompanyUser, userId, updateData)
      // Extract user from response (backend returns { message, user })
      const updatedUser = response.user || response;
      yield put(updateCompanyUserSuccessful(updatedUser))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(updateCompanyUserFailed(errMsg))
  }
}

// Delete Company User
function* deleteCompanyUser({ payload: { userId } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      yield call(deleteJwtCompanyUser, userId)
      yield put(deleteCompanyUserSuccessful(userId))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(deleteCompanyUserFailed(errMsg))
  }
}

export function* watchGetCompanyUsers() {
  yield takeEvery(GET_COMPANY_USERS, getCompanyUsers)
}

export function* watchUpdateCompanyUser() {
  yield takeEvery(UPDATE_COMPANY_USER, updateCompanyUser)
}

export function* watchDeleteCompanyUser() {
  yield takeEvery(DELETE_COMPANY_USER, deleteCompanyUser)
}

function* allUsersSaga() {
  yield all([
    fork(watchGetCompanyUsers),
    fork(watchUpdateCompanyUser),
    fork(watchDeleteCompanyUser),
  ])
}

export default allUsersSaga
