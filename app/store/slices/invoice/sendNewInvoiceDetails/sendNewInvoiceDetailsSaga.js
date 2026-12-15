import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getContractDetailsWithInvoicesRequest,
  getContractDetailsWithInvoicesSuccess,
  getContractDetailsWithInvoicesFailure,
} from './sendNewInvoiceDetailsSlice';
import { getContractDetailsWithInvoicesApi } from '../../../../services/api/invoice/sendNewInvoiceDetails/sendNewInvoiceDetailsApi';

/**
 * Worker saga: Get contract details with invoices
 */
function* getContractDetailsWithInvoicesSaga(action) {
  try {
    const contractData = yield call(getContractDetailsWithInvoicesApi, action.payload);
    console.log('Contract Data with Invoices:', JSON.stringify(contractData, null, 2));
    yield put(getContractDetailsWithInvoicesSuccess(contractData));
  } catch (error) {
    console.error('Contract Details Fetch Error:', error);
    yield put(getContractDetailsWithInvoicesFailure(error.message || 'Failed to fetch contract details'));
  }
}

/**
 * Watcher saga
 */
export default function* sendNewInvoiceDetailsSaga() {
  yield takeLatest(getContractDetailsWithInvoicesRequest.type, getContractDetailsWithInvoicesSaga);
}
