import { call, put, takeLatest, all } from 'redux-saga/effects';
import {
  searchTransporterRequest,
  searchTransporterSuccess,
  searchTransporterFailure,
  addTransporterRequest,
  addTransporterSuccess,
  addTransporterFailure,
  getTransportersRequest,
  getTransportersSuccess,
  getTransportersFailure
} from '../../slices/transporter/transporterSlice';
import { searchTransporterApi, createTransporterApi, getAllTransportersApi } from '../../../services/api/transporter/transporterApi';

// Worker Saga: Search Transporters
function* handleSearchTransporter(action) {
  try {
    const response = yield call(searchTransporterApi, action.payload);
    let data = response.data.data || response.data || [];
    
    if (data && !Array.isArray(data) && data.company) {
      data = [data.company];
    } else if (Array.isArray(data)) {
      data = data.map(item => item.company ? item.company : item);
    } else if (data && !Array.isArray(data)) {
      data = [data];
    }

    yield put(searchTransporterSuccess(data));
  } catch (error) {
    const message = error.response?.data?.message || 'Failed to search transporters';
    yield put(searchTransporterFailure(message));
  }
}

// Worker Saga: Add Transporter
function* handleAddTransporter(action) {
  try {
    const response = yield call(createTransporterApi, action.payload);
    yield put(addTransporterSuccess());
  } catch (error) {
    const message = error.response?.data?.message || 'Failed to add transporter';
    yield put(addTransporterFailure(message));
  }
}

// Worker Saga: Get All Transporters
function* handleGetTransporters() {
  try {
    const response = yield call(getAllTransportersApi);
    let data = response.data.data || response.data || [];
    
    if (Array.isArray(data)) {
      data = data.map(item => item.company ? item.company : item);
    }
    
    yield put(getTransportersSuccess(data));
  } catch (error) {
    const message = error.response?.data?.message || 'Failed to fetch transporters';
    yield put(getTransportersFailure(message));
  }
}

// Watcher Saga
export default function* transporterSaga() {
  yield all([
    takeLatest(searchTransporterRequest.type, handleSearchTransporter),
    takeLatest(addTransporterRequest.type, handleAddTransporter),
    takeLatest(getTransportersRequest.type, handleGetTransporters),
  ]);
}
