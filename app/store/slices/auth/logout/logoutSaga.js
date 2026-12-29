import { call, put, takeLatest } from 'redux-saga/effects';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  logoutRequest,
  logoutSuccess,
  logoutFailure,
} from './logoutSlice';
import { logoutApi } from '../../../../services/api/authApi';
import { tokenStorage } from '../../../../services/storage/tokenStorage';
import { userStorage } from '../../../../services/storage/userStorage';
import { logoutSuccess as authLogoutSuccess } from '../authSlice';

const clearContractDrafts = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const draftKeys = keys.filter(key => key.startsWith('@tradesetu_contract_draft_v1'));
    if (draftKeys.length > 0) {
      await AsyncStorage.multiRemove(draftKeys);
    }
  } catch (err) {
    console.warn('[LogoutSaga] Failed to clear contract drafts:', err?.message);
  }
};

/**
 * Logout Saga
 * Handles user logout and cleanup
 */
function* logoutSaga() {
  try {
    // Call logout API
    yield call(logoutApi);

    // Clear all stored data
    yield call(tokenStorage.clearAll);
    yield call(userStorage.removeUser);
    yield call(clearContractDrafts);

    // Dispatch success action to logout slice
    yield put(logoutSuccess());

    // Update auth slice to clear user data
    yield put(authLogoutSuccess());
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Logout failed';
    yield put(logoutFailure(errorMessage));
    
    // Even if API fails, clear local data
    yield call(tokenStorage.clearAll);
    yield call(userStorage.removeUser);
    yield call(clearContractDrafts);
    yield put(authLogoutSuccess());
  }
}

/**
 * Root Logout Saga
 */
export default function* logoutRootSaga() {
  yield takeLatest(logoutRequest.type, logoutSaga);
}
