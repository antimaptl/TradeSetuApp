import { call, put, takeLatest } from 'redux-saga/effects';
import {
  refreshTokenRequest,
  refreshTokenSuccess,
  refreshTokenFailure,
  getSessionsRequest,
  getSessionsSuccess,
  getSessionsFailure,
  revokeAllSessionsRequest,
  revokeAllSessionsSuccess,
  revokeAllSessionsFailure,
  logoutSuccess,
} from './authSlice';
import {
  refreshTokenApi,
  getSessionsApi,
  revokeAllSessionsApi,
} from '../../../services/api/authApi';
import { tokenStorage } from '../../../services/storage/tokenStorage';
import { userStorage } from '../../../services/storage/userStorage';

/**
 * Refresh Token Saga
 */
function* refreshTokenSaga() {
  try {
    const response = yield call(refreshTokenApi);
    const { accessToken, sessionId } = response.data;

    // Save new tokens
    yield call(tokenStorage.saveToken, accessToken);
    yield call(tokenStorage.saveSessionId, sessionId);

    // Dispatch success action
    yield put(refreshTokenSuccess({ accessToken, sessionId }));
  } catch (error) {
    // Clear tokens on refresh failure
    yield call(tokenStorage.clearAll);
    yield call(userStorage.removeUser);
    
    const errorMessage = error.response?.data?.message || error.message || 'Token refresh failed';
    yield put(refreshTokenFailure(errorMessage));
  }
}

/**
 * Get Sessions Saga
 */
function* getSessionsSaga() {
  try {
    const response = yield call(getSessionsApi);
    const { sessions } = response.data;

    yield put(getSessionsSuccess(sessions));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to get sessions';
    yield put(getSessionsFailure(errorMessage));
  }
}

/**
 * Revoke All Sessions Saga
 */
function* revokeAllSessionsSaga() {
  try {
    yield call(revokeAllSessionsApi);

    // Clear local data
    yield call(tokenStorage.clearAll);
    yield call(userStorage.removeUser);

    yield put(revokeAllSessionsSuccess());
    
    // Logout user after revoking all sessions
    yield put(logoutSuccess());
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to revoke sessions';
    yield put(revokeAllSessionsFailure(errorMessage));
  }
}

/**
 * Root Auth Saga
 */
export default function* authSaga() {
  yield takeLatest(refreshTokenRequest.type, refreshTokenSaga);
  yield takeLatest(getSessionsRequest.type, getSessionsSaga);
  yield takeLatest(revokeAllSessionsRequest.type, revokeAllSessionsSaga);
}
