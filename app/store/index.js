// Export store and persistor
export { default as store, persistor } from './store';

// Export auth actions
export {
  loginRequest,
  loginSuccess,
  loginFailure,
  logoutRequest,
  logoutSuccess,
  logoutFailure,
  refreshTokenRequest,
  refreshTokenSuccess,
  refreshTokenFailure,
  getSessionsRequest,
  getSessionsSuccess,
  getSessionsFailure,
  revokeAllSessionsRequest,
  revokeAllSessionsSuccess,
  revokeAllSessionsFailure,
  clearError,
  updateUser,
} from './slices/auth/authSlice';

// Export user actions
export {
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
  clearUserError,
} from './slices/account/userSlice';

// Export app actions
export {
  setAppReady,
  setTheme,
  setLanguage,
  setNetworkStatus,
} from './slices/app/appSlice';

// Export selectors
export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.user;
export const selectApp = (state) => state.app;
