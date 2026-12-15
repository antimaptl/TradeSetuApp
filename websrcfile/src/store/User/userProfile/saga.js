import { call, put, takeEvery } from "redux-saga/effects"
import {
  GET_USER_PROFILE,
  UPDATE_USER_PROFILE,
  CHANGE_PASSWORD,
} from "./actionTypes"
import {
  getUserProfileSuccessful,
  getUserProfileFailed,
  updateUserProfileSuccessful,
  updateUserProfileFailed,
  changePasswordSuccessful,
  changePasswordFailed,
} from "./actions"
import {
  getJwtUserProfile,
  putJwtUpdateUserProfile,
  putJwtChangePassword,
} from "helpers/fakebackend_helper"

// Get User Profile Saga
function* getUserProfileSaga() {
  try {
    const response = yield call(getJwtUserProfile)
    yield put(getUserProfileSuccessful(response))
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || "Failed to fetch user profile"
    yield put(getUserProfileFailed(errorMessage))
  }
}

// Update User Profile Saga
function* updateUserProfileSaga({ payload: profileData }) {
  try {
    const response = yield call(putJwtUpdateUserProfile, profileData)
    yield put(updateUserProfileSuccessful(response))
    // Refetch profile to get the latest data
    const updatedProfile = yield call(getJwtUserProfile)
    yield put(getUserProfileSuccessful(updatedProfile))
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || "Failed to update user profile"
    yield put(updateUserProfileFailed(errorMessage))
  }
}

// Change Password Saga
function* changePasswordSaga({ payload: passwordData }) {
  try {
    const response = yield call(putJwtChangePassword, passwordData)
    yield put(changePasswordSuccessful(response.message || "Password changed successfully"))
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || "Failed to change password"
    yield put(changePasswordFailed(errorMessage))
  }
}

function* userProfileSaga() {
  yield takeEvery(GET_USER_PROFILE, getUserProfileSaga)
  yield takeEvery(UPDATE_USER_PROFILE, updateUserProfileSaga)
  yield takeEvery(CHANGE_PASSWORD, changePasswordSaga)
}

export default userProfileSaga
