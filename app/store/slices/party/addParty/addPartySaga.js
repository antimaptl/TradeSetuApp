import { call, put, takeLatest } from 'redux-saga/effects';
import {
  searchPartyRequest,
  searchPartySuccess,
  searchPartyFailure,
  addPartyRequest,
  addPartySuccess,
  addPartyFailure,
} from './addPartySlice';
import { searchPartyApi, addPartyApi } from '../../../../services/api/party/addParty';

/**
 * Search Party Saga
 * Handles searching for entities/parties
 */
function* searchPartySaga(action) {
  try {
    const searchQuery = action.payload;
    
    if (!searchQuery || searchQuery.trim().length === 0) {
      yield put(searchPartySuccess([]));
      return;
    }

    const response = yield call(searchPartyApi, searchQuery);
    
    console.log('Search Party API Response:', JSON.stringify(response.data, null, 2));
    
    const results = response.data.results || response.data.entities || response.data || [];

    yield put(searchPartySuccess(results));
  } catch (error) {
    console.error('Search Party API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to search parties';
    yield put(searchPartyFailure(errorMessage));
  }
}

/**
 * Add Party Saga
 * Handles adding new party
 */
function* addPartySaga(action) {
  try {
    const response = yield call(addPartyApi, action.payload);
    
    console.log('Add Party API Response:', JSON.stringify(response.data, null, 2));
    
    const party = response.data;

    yield put(addPartySuccess(party));
  } catch (error) {
    console.error('Add Party API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to add party';
    yield put(addPartyFailure(errorMessage));
  }
}

/**
 * Root Add Party Saga
 */
export default function* addPartyRootSaga() {
  yield takeLatest(searchPartyRequest.type, searchPartySaga);
  yield takeLatest(addPartyRequest.type, addPartySaga);
}
