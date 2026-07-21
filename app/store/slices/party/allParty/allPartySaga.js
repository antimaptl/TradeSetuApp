import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getAllPartiesRequest,
  getAllPartiesSuccess,
  getAllPartiesFailure,
  updatePartyRequest,
  updatePartySuccess,
  updatePartyFailure,
  deletePartyRequest,
  deletePartySuccess,
  deletePartyFailure,
  approvePartyRequest,
  approvePartySuccess,
  approvePartyFailure,
  rejectPartyRequest,
  rejectPartySuccess,
  rejectPartyFailure,
} from './allPartySlice';
import { 
  getAllPartiesApi, 
  updatePartyApi, 
  deletePartyApi,
  approvePartyApi,
  rejectPartyApi
} from '../../../../services/api/party/allParty/allPartyApi';

/**
 * Get All Parties Saga
 * Handles fetching all parties
 */
function* getAllPartiesSaga(action) {
  try {
    const status = action.payload;
    const response = yield call(getAllPartiesApi, status);
    
    console.log('Get All Parties API Response:', JSON.stringify(response.data, null, 2));
    
    let parties = [];
    if (response.data) {
      if (response.data.data && Array.isArray(response.data.data.parties)) {
        parties = response.data.data.parties;
      } else if (Array.isArray(response.data.parties)) {
        parties = response.data.parties;
      } else if (Array.isArray(response.data.data)) {
        parties = response.data.data;
      } else if (Array.isArray(response.data)) {
        parties = response.data;
      }
    }

    yield put(getAllPartiesSuccess(parties));
  } catch (error) {
    console.error('Get All Parties API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch parties';
    yield put(getAllPartiesFailure(errorMessage));
  }
}

/**
 * Update Party Saga
 * Handles updating a party
 */
function* updatePartySaga(action) {
  try {
    const { id, data } = action.payload;
    const response = yield call(updatePartyApi, id, data);
    
    console.log('Update Party API Response:', JSON.stringify(response.data, null, 2));
    
    const updatedParty = response.data.party || response.data;

    yield put(updatePartySuccess(updatedParty));
  } catch (error) {
    console.error('Update Party API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update party';
    yield put(updatePartyFailure(errorMessage));
  }
}

/**
 * Delete Party Saga
 * Handles deleting a party
 */
function* deletePartySaga(action) {
  try {
    const partyId = action.payload;
    yield call(deletePartyApi, partyId);
    
    console.log('Delete Party Success:', partyId);

    yield put(deletePartySuccess(partyId));
  } catch (error) {
    console.error('Delete Party API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete party';
    yield put(deletePartyFailure(errorMessage));
  }
}

/**
 * Approve Party Saga
 */
function* approvePartySaga(action) {
  try {
    const partyId = action.payload;
    const response = yield call(approvePartyApi, partyId);
    
    console.log('Approve Party API Response:', JSON.stringify(response.data, null, 2));
    
    const updatedParty = response.data.data?.party || response.data.party || response.data;

    yield put(approvePartySuccess(updatedParty));
  } catch (error) {
    console.error('Approve Party API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to approve party';
    yield put(approvePartyFailure(errorMessage));
  }
}

/**
 * Reject Party Saga
 */
function* rejectPartySaga(action) {
  try {
    const partyId = action.payload;
    const response = yield call(rejectPartyApi, partyId);
    
    console.log('Reject Party API Response:', JSON.stringify(response.data, null, 2));
    
    const updatedParty = response.data.data?.party || response.data.party || response.data;

    yield put(rejectPartySuccess(updatedParty));
  } catch (error) {
    console.error('Reject Party API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to reject party';
    yield put(rejectPartyFailure(errorMessage));
  }
}

/**
 * Root All Party Saga
 */
export default function* allPartyRootSaga() {
  yield takeLatest(getAllPartiesRequest.type, getAllPartiesSaga);
  yield takeLatest(updatePartyRequest.type, updatePartySaga);
  yield takeLatest(deletePartyRequest.type, deletePartySaga);
  yield takeLatest(approvePartyRequest.type, approvePartySaga);
  yield takeLatest(rejectPartyRequest.type, rejectPartySaga);
}
