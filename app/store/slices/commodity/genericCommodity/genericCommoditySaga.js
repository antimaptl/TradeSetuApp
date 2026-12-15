import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getGenericCommodityListRequest,
  getGenericCommodityListSuccess,
  getGenericCommodityListFailure,
} from './genericCommoditySlice';
import { getGenericCommodityListApi } from '../../../../services/api/commodity/genericCommodity';

/**
 * Get Generic Commodity List Saga
 * Handles fetching generic commodity list
 */
function* getGenericCommodityListSaga() {
  try {
    const response = yield call(getGenericCommodityListApi);
    
    console.log('Generic Commodity List API Response:', JSON.stringify(response.data, null, 2));
    
    const commodities = response.data;

    // Dispatch success action
    yield put(getGenericCommodityListSuccess(commodities));
  } catch (error) {
    console.error('Generic Commodity List API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch commodity list';
    yield put(getGenericCommodityListFailure(errorMessage));
  }
}

/**
 * Root Generic Commodity Saga
 */
export default function* genericCommodityRootSaga() {
  yield takeLatest(getGenericCommodityListRequest.type, getGenericCommodityListSaga);
}
