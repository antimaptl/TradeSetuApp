import { call, put, takeLatest } from 'redux-saga/effects';
import {
  registerRequest,
  registerSuccess,
  registerFailure,
} from './registerSlice';
import { registerApi } from '../../../../services/api/authApi';
import { tokenStorage } from '../../../../services/storage/tokenStorage';
import { userStorage } from '../../../../services/storage/userStorage';
import { loginSuccess } from '../authSlice';
import { extractErrorMessage } from '../../../../helpers/errorHelper';

/**
 * Register Saga
 * Handles user registration (does not auto-login, tokens not provided)
 */
function* registerSaga(action) {
  try {
    const response = yield call(registerApi, action.payload);
    
    console.log('Register API Response:', JSON.stringify(response.data, null, 2));
    
    const { company, user, message } = response.data;

    // Registration successful - dispatch success
    yield put(registerSuccess({ company, user, message }));

    // Note: User needs to login separately after registration
    // No tokens are provided during registration
  } catch (error) {
    console.error('Register API Error:', error.response?.data || error.message);
    const errorMessage = extractErrorMessage(error, 'Registration failed');
    yield put(registerFailure(errorMessage));
  }
}

/**
 * Root Register Saga
 */
export default function* registerRootSaga() {
  yield takeLatest(registerRequest.type, registerSaga);
}
