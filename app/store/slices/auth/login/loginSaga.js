import { call, put, takeLatest } from 'redux-saga/effects';
import {
  loginRequest,
  loginSuccess,
  loginFailure,
} from './loginSlice';
import { loginApi } from '../../../../services/api/authApi';
import { tokenStorage } from '../../../../services/storage/tokenStorage';
import { userStorage } from '../../../../services/storage/userStorage';
import { loginSuccess as authLoginSuccess } from '../authSlice';
import { extractErrorMessage } from '../../../../helpers/errorHelper';

/**
 * Login Saga
 * Handles user login and token management
 */
function* loginSaga(action) {
  try {
    const response = yield call(loginApi, action.payload);
    console.log('[LoginSaga] ✅ API Response:', JSON.stringify(response.data, null, 2));
    const { accessToken, sessionId, user } = response.data;

    // Save tokens to AsyncStorage
    yield call(tokenStorage.saveToken, accessToken);
    yield call(tokenStorage.saveSessionId, sessionId);
    
    // Save user data to AsyncStorage
    yield call(userStorage.saveUser, user);

    // Dispatch success action to login slice
    yield put(loginSuccess());

    // Update auth slice to mark user as logged in
    yield put(authLoginSuccess({ accessToken, sessionId, user }));
  } catch (error) {
    console.log('[LoginSaga] ❌ API Error:', JSON.stringify(error?.response?.data, null, 2));
    console.log('[LoginSaga] ❌ Status:', error?.response?.status);
    const errorMessage = extractErrorMessage(error, 'Login failed');
    yield put(loginFailure(errorMessage));
  }
}

/**
 * Root Login Saga
 */
export default function* loginRootSaga() {
  yield takeLatest(loginRequest.type, loginSaga);
}
