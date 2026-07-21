import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getSellerRepresentativesRequest,
  getSellerRepresentativesSuccess,
  getSellerRepresentativesFailure,
  getBuyerRepresentativesRequest,
  getBuyerRepresentativesSuccess,
  getBuyerRepresentativesFailure,
  getSellerBrokerRepresentativesRequest,
  getSellerBrokerRepresentativesSuccess,
  getSellerBrokerRepresentativesFailure,
  getBuyerBrokerRepresentativesRequest,
  getBuyerBrokerRepresentativesSuccess,
  getBuyerBrokerRepresentativesFailure,
  createContractRequest,
  createContractSuccess,
  createContractFailure,
} from './createNewContractSlice';
import {
  getUsersByEntityIdsApi,
  createContractApi,
} from '../../../../services/api/contract/createNewContract';

/**
 * Get Seller Representatives Saga
 */
function* getSellerRepresentativesSaga(action) {
  try {
    const { entityId } = action.payload;
    const response = yield call(getUsersByEntityIdsApi, [entityId]);
    
    console.log('Seller Representatives API Response:', response.data);
    
    let representatives = [];
    if (response.data) {
      if (Array.isArray(response.data.users)) {
        representatives = response.data.users;
      } else if (Array.isArray(response.data)) {
        representatives = response.data;
      }
    }
    yield put(getSellerRepresentativesSuccess(representatives));
  } catch (error) {
    console.error('Get Seller Representatives Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch seller representatives';
    yield put(getSellerRepresentativesFailure(errorMessage));
  }
}

/**
 * Get Buyer Representatives Saga
 */
function* getBuyerRepresentativesSaga(action) {
  try {
    const { entityId } = action.payload;
    const response = yield call(getUsersByEntityIdsApi, [entityId]);
    
    console.log('Buyer Representatives API Response:', response.data);
    
    let representatives = [];
    if (response.data) {
      if (Array.isArray(response.data.users)) {
        representatives = response.data.users;
      } else if (Array.isArray(response.data)) {
        representatives = response.data;
      }
    }
    yield put(getBuyerRepresentativesSuccess(representatives));
  } catch (error) {
    console.error('Get Buyer Representatives Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch buyer representatives';
    yield put(getBuyerRepresentativesFailure(errorMessage));
  }
}

/**
 * Get Seller Broker Representatives Saga
 */
function* getSellerBrokerRepresentativesSaga(action) {
  try {
    const { entityId } = action.payload;
    const response = yield call(getUsersByEntityIdsApi, [entityId]);
    
    console.log('Seller Broker Representatives API Response:', response.data);
    
    let representatives = [];
    if (response.data) {
      if (Array.isArray(response.data.users)) {
        representatives = response.data.users;
      } else if (Array.isArray(response.data)) {
        representatives = response.data;
      }
    }
    yield put(getSellerBrokerRepresentativesSuccess(representatives));
  } catch (error) {
    console.error('Get Seller Broker Representatives Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch seller broker representatives';
    yield put(getSellerBrokerRepresentativesFailure(errorMessage));
  }
}

/**
 * Get Buyer Broker Representatives Saga
 */
function* getBuyerBrokerRepresentativesSaga(action) {
  try {
    const { entityId } = action.payload;
    const response = yield call(getUsersByEntityIdsApi, [entityId]);
    
    console.log('Buyer Broker Representatives API Response:', response.data);
    
    let representatives = [];
    if (response.data) {
      if (Array.isArray(response.data.users)) {
        representatives = response.data.users;
      } else if (Array.isArray(response.data)) {
        representatives = response.data;
      }
    }
    yield put(getBuyerBrokerRepresentativesSuccess(representatives));
  } catch (error) {
    console.error('Get Buyer Broker Representatives Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch buyer broker representatives';
    yield put(getBuyerBrokerRepresentativesFailure(errorMessage));
  }
}

/**
 * Create Contract Saga
 */
function* createContractSaga(action) {
  try {
    const contractData = action.payload;
    const response = yield call(createContractApi, contractData);
    
    console.log('Create Contract API Response:', response.data);
    
    const contract = response.data.contract || response.data;
    yield put(createContractSuccess(contract));
  } catch (error) {
    console.error('Create Contract Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to create contract';
    yield put(createContractFailure(errorMessage));
  }
}

/**
 * Root Saga for Create New Contract
 */
export default function* createNewContractSaga() {
  yield takeLatest(getSellerRepresentativesRequest.type, getSellerRepresentativesSaga);
  yield takeLatest(getBuyerRepresentativesRequest.type, getBuyerRepresentativesSaga);
  yield takeLatest(getSellerBrokerRepresentativesRequest.type, getSellerBrokerRepresentativesSaga);
  yield takeLatest(getBuyerBrokerRepresentativesRequest.type, getBuyerBrokerRepresentativesSaga);
  yield takeLatest(createContractRequest.type, createContractSaga);
}
