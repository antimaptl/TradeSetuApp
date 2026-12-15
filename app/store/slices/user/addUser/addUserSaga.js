import { call, put, takeLatest } from 'redux-saga/effects';
import {
  addUserRequest,
  addUserSuccess,
  addUserFailure,
} from './addUserSlice';
import { addUserApi } from '../../../../services/api/user/addUser';

/**
 * Add User Saga
 */
function* addUserSaga(action) {
  try {
    const response = yield call(addUserApi, action.payload);
    
    console.log('Add User API Response:', JSON.stringify(response.data, null, 2));
    
    if (response.data) {
      yield put(addUserSuccess(response.data.user || response.data));
    } else {
      yield put(addUserFailure('Failed to add user'));
    }
  } catch (error) {
    console.error('Add User Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to add user';
    yield put(addUserFailure(errorMessage));
  }
}

/**
 * Watcher saga
 */
export default function* watchAddUser() {
  yield takeLatest(addUserRequest.type, addUserSaga);
}
