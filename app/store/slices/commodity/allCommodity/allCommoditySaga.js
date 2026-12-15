import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getAllCommoditiesRequest,
  getAllCommoditiesSuccess,
  getAllCommoditiesFailure,
  updateCommodityRequest,
  updateCommoditySuccess,
  updateCommodityFailure,
  deleteCommodityRequest,
  deleteCommoditySuccess,
  deleteCommodityFailure,
} from './allCommoditySlice';
import { getAllCommoditiesApi, updateCommodityApi, deleteCommodityApi } from '../../../../services/api/commodity/allCommodity';

/**
 * Get all commodities saga
 */
function* getAllCommoditiesSaga() {
  try {
    const response = yield call(getAllCommoditiesApi);
    
    console.log('Get All Commodities API Response:', JSON.stringify(response.data, null, 2));
    
    if (response.data) {
      // Flatten the hierarchical structure into a flat array
      const hierarchy = response.data.hierarchy || [];
      const flattenedCommodities = [];
      
      hierarchy.forEach(category => {
        category.subcategories?.forEach(subcategory => {
          subcategory.varieties?.forEach(variety => {
            flattenedCommodities.push({
              id: variety.id,
              category_id: category.id,
              category_name: category.category_name,
              subcategory_id: subcategory.id,
              subcategory_name: subcategory.subcategory_name,
              variety_id: variety.id,
              variety_name: variety.variety_name,
              createdAt: variety.created_at || variety.createdAt,
              updatedAt: variety.updated_at || variety.updatedAt,
              created_at: variety.created_at || variety.createdAt,
              updated_at: variety.updated_at || variety.updatedAt,
              brokerageRates: variety.brokerageRates || [],
            });
          });
        });
      });
      
      console.log('Flattened Commodities Array:', flattenedCommodities.length, 'items');
      
      yield put(getAllCommoditiesSuccess(flattenedCommodities));
    } else {
      yield put(getAllCommoditiesFailure('Failed to fetch commodities'));
    }
  } catch (error) {
    console.error('Get All Commodities API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch commodities';
    yield put(getAllCommoditiesFailure(errorMessage));
  }
}

/**
 * Update commodity saga
 */
function* updateCommoditySaga(action) {
  try {
    const response = yield call(updateCommodityApi, action.payload);
    
    if (response.data) {
      yield put(updateCommoditySuccess(response.data.commodity || response.data));
    } else {
      yield put(updateCommodityFailure('Failed to update commodity'));
    }
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update commodity';
    yield put(updateCommodityFailure(errorMessage));
  }
}

/**
 * Delete commodity saga
 */
function* deleteCommoditySaga(action) {
  try {
    console.log('Delete Commodity - Variety ID:', action.payload);
    
    const response = yield call(deleteCommodityApi, action.payload);
    
    console.log('Delete Commodity API Response:', response.data);
    
    if (response.data) {
      // Pass the variety_id to remove from state
      yield put(deleteCommoditySuccess(action.payload));
    } else {
      yield put(deleteCommodityFailure('Failed to delete commodity'));
    }
  } catch (error) {
    console.error('Delete Commodity API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete commodity';
    yield put(deleteCommodityFailure(errorMessage));
  }
}

/**
 * Watcher saga
 */
export function* watchAllCommodity() {
  yield takeLatest(getAllCommoditiesRequest.type, getAllCommoditiesSaga);
  yield takeLatest(updateCommodityRequest.type, updateCommoditySaga);
  yield takeLatest(deleteCommodityRequest.type, deleteCommoditySaga);
}
