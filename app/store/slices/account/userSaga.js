import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getUserProfileRequest,
  getUserProfileSuccess,
  getUserProfileFailure,
  updateUserProfileRequest,
  updateUserProfileSuccess,
  updateUserProfileFailure,
  changePasswordRequest,
  changePasswordSuccess,
  changePasswordFailure,
  getAllUsersRequest,
  getAllUsersSuccess,
  getAllUsersFailure,
} from './userSlice';
import {
  getUserProfileApi,
  updateUserProfileApi,
  changePasswordApi,
  getAllUsersApi,
} from '../../../services/api/userApi';
import { userStorage } from '../../../services/storage/userStorage';
import { updateUser } from '../auth/authSlice';

/**
 * Get User Profile Saga
 */
function* getUserProfileSaga() {
  try {
    const response = yield call(getUserProfileApi);
    const profile = response.data;

    yield put(getUserProfileSuccess(profile));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to get profile';
    yield put(getUserProfileFailure(errorMessage));
  }
}

/**
 * Update User Profile Saga
 */
function* updateUserProfileSaga(action) {
  try {
    const response = yield call(updateUserProfileApi, action.payload);
    const updatedProfile = response.data;

    // Update local storage
    yield call(userStorage.updateUser, updatedProfile);

    // Update both user slice and auth slice
    yield put(updateUserProfileSuccess(updatedProfile));
    yield put(updateUser(updatedProfile));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update profile';
    yield put(updateUserProfileFailure(errorMessage));
  }
}

/**
 * Change Password Saga
 */
function* changePasswordSaga(action) {
  try {
    yield call(changePasswordApi, action.payload);
    yield put(changePasswordSuccess());
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to change password';
    yield put(changePasswordFailure(errorMessage));
  }
}

/**
 * Get All Users Saga (Admin)
 */
function* getAllUsersSaga() {
  try {
    const response = yield call(getAllUsersApi);
    const users = response.data;

    yield put(getAllUsersSuccess(users));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to get users';
    yield put(getAllUsersFailure(errorMessage));
  }
}

/**
 * Root User Saga
 */
export default function* userSaga() {
  yield takeLatest(getUserProfileRequest.type, getUserProfileSaga);
  yield takeLatest(updateUserProfileRequest.type, updateUserProfileSaga);
  yield takeLatest(changePasswordRequest.type, changePasswordSaga);
  yield takeLatest(getAllUsersRequest.type, getAllUsersSaga);
}
