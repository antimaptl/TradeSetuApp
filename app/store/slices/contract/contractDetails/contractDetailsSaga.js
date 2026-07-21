import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getContractDetailsRequest,
  getContractDetailsSuccess,
  getContractDetailsFailure,
  getContractMyRoleRequest,
  getContractMyRoleSuccess,
  getContractMyRoleFailure,
} from './contractDetailsSlice';
import axiosInstance from '../../../../services/api/axiosInstance';
import { getContractDetailsApi, getContractMyRoleApi } from '../../../../services/api/contract/contractDetails/contractDetailsApi';

/**
 * Get Contract Details Saga
 * Handles fetching contract details by ID
 */
function* getContractDetailsSaga(action) {
  try {
    const contractId = action.payload;
    const response = yield call(getContractDetailsApi, contractId);
    
    console.log('Get Contract Details API Response:', JSON.stringify(response.data, null, 2));
    
    let contract = response.data.contract || response.data;

    // Enriched detail fetch for loadings, unloadings, and invoices
    try {
      const enrichedRes = yield call([axiosInstance, axiosInstance.get], '/contract/details-with-invoices-loading/all');
      const allContracts = enrichedRes.data?.data || enrichedRes.data || [];
      const found = allContracts.find(c => String(c.id) === String(contractId));
      if (found) {
        contract = {
          ...contract,
          loadings: found.loadings || found.loading_details || found.loadingDetails || [],
          unloadings: found.unloadings || found.unloading_details || found.unloadingDetails || [],
          invoices: found.invoices || found.invoice_details || found.invoiceDetails || [],
          ...found
        };
      }
    } catch (e) {
      console.warn('Failed to fetch enriched contract details:', e);
    }

    yield put(getContractDetailsSuccess(contract));
  } catch (error) {
    console.error('Get Contract Details API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch contract details';
    yield put(getContractDetailsFailure(errorMessage));
  }
}

/**
 * Get Contract My Role Saga
 */
function* getContractMyRoleSaga(action) {
  try {
    const contractId = action.payload;
    const response = yield call(getContractMyRoleApi, contractId);
    console.log('Get Contract My Role API Response:', JSON.stringify(response.data, null, 2));
    yield put(getContractMyRoleSuccess(response.data));
  } catch (error) {
    console.error('Get Contract My Role API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch contract my role';
    yield put(getContractMyRoleFailure(errorMessage));
  }
}

/**
 * Root Contract Details Saga
 */
export default function* contractDetailsRootSaga() {
  yield takeLatest(getContractDetailsRequest.type, getContractDetailsSaga);
  yield takeLatest(getContractMyRoleRequest.type, getContractMyRoleSaga);
}
