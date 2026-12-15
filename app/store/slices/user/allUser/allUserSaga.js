import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getAllUsersRequest,
  getAllUsersSuccess,
  getAllUsersFailure,
  updateUserRequest,
  updateUserSuccess,
  updateUserFailure,
  deleteUserRequest,
  deleteUserSuccess,
  deleteUserFailure,
} from './allUserSlice';
import { getAllUsersApi, updateUserApi, deleteUserApi } from '../../../../services/api/user/allUser';

/**
 * Get all users saga
 */
function* getAllUsersSaga() {
  try {
    const response = yield call(getAllUsersApi);
    
    if (response.data) {
      yield put(getAllUsersSuccess(response.data.users || response.data));
    } else {
      yield put(getAllUsersFailure('Failed to fetch users'));
    }
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch users';
    yield put(getAllUsersFailure(errorMessage));
  }
}

/**
 * Update user saga
 */
function* updateUserSaga(action) {
  try {
    const response = yield call(updateUserApi, action.payload);
    
    if (response.data) {
      yield put(updateUserSuccess(response.data.user || response.data));
    } else {
      yield put(updateUserFailure('Failed to update user'));
    }
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update user';
    yield put(updateUserFailure(errorMessage));
  }
}

/**
 * Delete user saga
 */
function* deleteUserSaga(action) {
  try {
    const response = yield call(deleteUserApi, action.payload);
    
    if (response.data) {
      yield put(deleteUserSuccess(action.payload));
    } else {
      yield put(deleteUserFailure('Failed to delete user'));
    }
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete user';
    yield put(deleteUserFailure(errorMessage));
  }
}

/**
 * Watcher saga
 */
export function* watchAllUser() {
  yield takeLatest(getAllUsersRequest.type, getAllUsersSaga);
  yield takeLatest(updateUserRequest.type, updateUserSaga);
  yield takeLatest(deleteUserRequest.type, deleteUserSaga);
}
