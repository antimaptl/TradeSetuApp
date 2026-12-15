import { call, put, takeLatest } from 'redux-saga/effects';
import {
  cancelInvoiceRequest,
  cancelInvoiceSuccess,
  cancelInvoiceFailure,
} from './cancelInvoiceSlice';
import { cancelInvoiceApi } from '../../../../services/api/invoice/cancelInvoice/cancelInvoiceApi';

/**
 * Worker saga: Cancel invoice
 */
function* cancelInvoiceSaga(action) {
  try {
    const response = yield call(cancelInvoiceApi, action.payload);
    console.log('Cancel Invoice Response:', response);
    yield put(cancelInvoiceSuccess(response));
  } catch (error) {
    console.error('Cancel Invoice Error:', error);
    yield put(cancelInvoiceFailure(error.message || 'Failed to cancel invoice'));
  }
}

/**
 * Watcher saga
 */
export default function* watchCancelInvoice() {
  yield takeLatest(cancelInvoiceRequest.type, cancelInvoiceSaga);
}
