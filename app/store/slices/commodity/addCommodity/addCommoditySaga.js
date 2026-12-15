import { call, put, takeLatest } from 'redux-saga/effects';
import {
  addCommodityRequest,
  addCommoditySuccess,
  addCommodityFailure,
} from './addCommoditySlice';
import { addCommodityApi } from '../../../../services/api/commodity/addCommodity';

/**
 * Add Commodity Saga
 * Handles adding new user commodity with authentication
 */
function* addCommoditySaga(action) {
  try {
    const response = yield call(addCommodityApi, action.payload);
    
    console.log('Add Commodity API Response:', JSON.stringify(response.data, null, 2));
    
    const commodity = response.data;

    // Dispatch success action
    yield put(addCommoditySuccess(commodity));
  } catch (error) {
    console.error('Add Commodity API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to add commodity';
    yield put(addCommodityFailure(errorMessage));
  }
}

/**
 * Root Add Commodity Saga
 */
export default function* addCommodityRootSaga() {
  yield takeLatest(addCommodityRequest.type, addCommoditySaga);
}
