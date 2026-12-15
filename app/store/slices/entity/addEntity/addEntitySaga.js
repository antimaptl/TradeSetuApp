import { call, put, takeLatest } from 'redux-saga/effects';
import {
  addEntityRequest,
  addEntitySuccess,
  addEntityFailure,
} from './addEntitySlice';
import { addEntityApi } from '../../../../services/api/entity/addEntity';

/**
 * Add Entity Saga
 * Handles adding new entity with authentication
 */
function* addEntitySaga(action) {
  try {
    const response = yield call(addEntityApi, action.payload);
    
    console.log('Add Entity API Response:', JSON.stringify(response.data, null, 2));
    
    const entity = response.data;

    // Dispatch success action
    yield put(addEntitySuccess(entity));
  } catch (error) {
    console.error('Add Entity API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to add entity';
    yield put(addEntityFailure(errorMessage));
  }
}

/**
 * Root Add Entity Saga
 */
export default function* addEntityRootSaga() {
  yield takeLatest(addEntityRequest.type, addEntitySaga);
}
