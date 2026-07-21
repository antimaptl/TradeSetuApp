import { call, put, takeLatest } from 'redux-saga/effects';
import {
  searchContractsRequest,
  searchContractsSuccess,
  searchContractsFailure,
} from './sendNewInvoiceSlice';
import { searchContractsApi } from '../../../../services/api/invoice/sendNewInvoice/sendNewInvoiceApi';

/**
 * Worker saga: Search contracts for invoice
 */
function* searchContractsSaga(action) {
  try {
    console.log('[SAGA] searchContractsSaga payload:', JSON.stringify(action.payload));
    const response = yield call(searchContractsApi, action.payload);
    console.log('[SAGA] searchContractsSaga API response:', JSON.stringify(response));
    const contractsList = Array.isArray(response) ? response : (response?.contracts || response?.data || []);
    console.log('[SAGA] searchContractsSaga contractsList extracted:', JSON.stringify(contractsList));
    yield put(searchContractsSuccess(contractsList));
  } catch (error) {
    console.error('[SAGA] searchContractsSaga Error:', error);
    yield put(searchContractsFailure(error.message || 'Failed to search contracts'));
  }
}

/**
 * Watcher saga: watches for search contracts actions
 */
export default function* sendNewInvoiceSaga() {
  yield takeLatest(searchContractsRequest.type, searchContractsSaga);
}
