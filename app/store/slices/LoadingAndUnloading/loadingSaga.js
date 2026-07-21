import { call, put, takeLatest } from 'redux-saga/effects';
import {
  fetchContractsWithLoadingApi,
  searchContractsApi,
  createContractLoadingApi,
  fetchContractLoadingsApi,
} from '../../../services/api/LoadingAndUnloading/loadingApi';
import {
  fetchContractsWithLoadingSuccess,
  fetchContractsWithLoadingFailure,
  searchContractsSuccess,
  searchContractsFailure,
  createContractLoadingSuccess,
  createContractLoadingFailure,
  fetchContractLoadingsSuccess,
  fetchContractLoadingsFailure,
} from './loadingSlice';


// Worker saga: Fetch contracts with loading
function* fetchContractsWithLoadingSaga() {
  try {
    const response = yield call(fetchContractsWithLoadingApi);
    yield put(fetchContractsWithLoadingSuccess(response));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch contracts';
    yield put(fetchContractsWithLoadingFailure(errorMessage));
  }
}

// Worker saga: Fetch all contract loadings
function* fetchContractLoadingsSaga() {
  try {
    const response = yield call(fetchContractLoadingsApi);
    const loadings = response?.data || response?.loadings || response || [];
    yield put(fetchContractLoadingsSuccess(loadings));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch loadings';
    yield put(fetchContractLoadingsFailure(errorMessage));
  }
}

// Worker saga: Search contracts
function* searchContractsSaga(action) {
  try {
    const response = yield call(searchContractsApi, action.payload);
    const contractsList = Array.isArray(response) ? response : (response?.contracts || response?.data || []);
    yield put(searchContractsSuccess(contractsList));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to search contracts';
    yield put(searchContractsFailure(errorMessage));
  }
}

// Worker saga: Create contract loading
function* createContractLoadingSaga(action) {
  try {
    const response = yield call(createContractLoadingApi, action.payload);
    yield put(createContractLoadingSuccess(response));
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to create contract loading';
    yield put(createContractLoadingFailure(errorMessage));
  }
}

// Watcher saga
export default function* loadingAndUnloadingWatcher() {
  yield takeLatest('loadingAndUnloading/fetchContractsWithLoadingRequest', fetchContractsWithLoadingSaga);
  yield takeLatest('loadingAndUnloading/fetchContractLoadingsRequest', fetchContractLoadingsSaga);
  yield takeLatest('loadingAndUnloading/searchContractsRequest', searchContractsSaga);
  // yield takeLatest('loadingAndUnloading/createContractLoadingRequest', createContractLoadingSaga); // Deprecated: Replaced by submitLoadingData thunk
}
