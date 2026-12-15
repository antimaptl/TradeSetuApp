import {
  GET_USER_PROFILE,
  GET_USER_PROFILE_SUCCESSFUL,
  GET_USER_PROFILE_FAILED,
  UPDATE_USER_PROFILE,
  UPDATE_USER_PROFILE_SUCCESSFUL,
  UPDATE_USER_PROFILE_FAILED,
  CHANGE_PASSWORD,
  CHANGE_PASSWORD_SUCCESSFUL,
  CHANGE_PASSWORD_FAILED,
  CLEAR_USER_PROFILE_STATE,
} from "./actionTypes"

// Get User Profile
export const getUserProfile = () => ({
  type: GET_USER_PROFILE,
})

export const getUserProfileSuccessful = profile => ({
  type: GET_USER_PROFILE_SUCCESSFUL,
  payload: profile,
})

export const getUserProfileFailed = error => ({
  type: GET_USER_PROFILE_FAILED,
  payload: error,
})

// Update User Profile
export const updateUserProfile = profileData => ({
  type: UPDATE_USER_PROFILE,
  payload: profileData,
})

export const updateUserProfileSuccessful = profile => ({
  type: UPDATE_USER_PROFILE_SUCCESSFUL,
  payload: profile,
})

export const updateUserProfileFailed = error => ({
  type: UPDATE_USER_PROFILE_FAILED,
  payload: error,
})

// Change Password
export const changePassword = passwordData => ({
  type: CHANGE_PASSWORD,
  payload: passwordData,
})

export const changePasswordSuccessful = message => ({
  type: CHANGE_PASSWORD_SUCCESSFUL,
  payload: message,
})

export const changePasswordFailed = error => ({
  type: CHANGE_PASSWORD_FAILED,
  payload: error,
})

// Clear State
export const clearUserProfileState = () => ({
  type: CLEAR_USER_PROFILE_STATE,
})
