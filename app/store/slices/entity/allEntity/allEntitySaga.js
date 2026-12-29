import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getAllEntitiesRequest,
  getAllEntitiesSuccess,
  getAllEntitiesFailure,
  updateEntityRequest,
  updateEntitySuccess,
  updateEntityFailure,
  deleteEntityRequest,
  deleteEntitySuccess,
  deleteEntityFailure,
} from './allEntitySlice';
import { getAllEntitiesApi, updateEntityApi, deleteEntityApi } from '../../../../services/api/entity/allEntity';

/**
 * Get all entities saga
 */
function* getAllEntitiesSaga(action) {
  try {
    const response = yield call(getAllEntitiesApi, action?.payload);
    console.log('[ENTITY API RESPONSE]', JSON.stringify(response?.data, null, 2));
    
    if (response.data) {
      let entities = [];
      if (Array.isArray(response.data.entities)) {
        entities = response.data.entities;
      } else if (Array.isArray(response.data)) {
        entities = response.data;
      }
      yield put(getAllEntitiesSuccess(entities));
    } else {
      yield put(getAllEntitiesFailure('Failed to fetch entities'));
    }
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch entities';
    yield put(getAllEntitiesFailure(errorMessage));
  }
}

/**
 * Update entity saga
 */
function* updateEntitySaga(action) {
  try {
    const response = yield call(updateEntityApi, action.payload);
    
    if (response.data) {
      yield put(updateEntitySuccess(response.data.entity || response.data));
    } else {
      yield put(updateEntityFailure('Failed to update entity'));
    }
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update entity';
    yield put(updateEntityFailure(errorMessage));
  }
}

/**
 * Delete entity saga
 */
function* deleteEntitySaga(action) {
  try {
    const response = yield call(deleteEntityApi, action.payload);
    
    if (response.data) {
      yield put(deleteEntitySuccess(action.payload));
    } else {
      yield put(deleteEntityFailure('Failed to delete entity'));
    }
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete entity';
    yield put(deleteEntityFailure(errorMessage));
  }
}

/**
 * Watcher saga
 */
export function* watchAllEntity() {
  yield takeLatest(getAllEntitiesRequest.type, getAllEntitiesSaga);
  yield takeLatest(updateEntityRequest.type, updateEntitySaga);
  yield takeLatest(deleteEntityRequest.type, deleteEntitySaga);
}
