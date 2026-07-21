import { call, put, takeLatest } from 'redux-saga/effects';
import { sendInvoiceApi } from '../../../../services/api/invoice/addInvoice/sendInvoiceApi';
import { sendInvoiceSuccess, sendInvoiceFailure } from './sendInvoiceSlice';

function* sendInvoiceSaga(action) {
  try {
    console.log('Send Invoice API Payload:', JSON.stringify(action.payload, null, 2));
    const response = yield call(sendInvoiceApi, action.payload);
    console.log('Send Invoice API Response:', JSON.stringify(response, null, 2));
    yield put(sendInvoiceSuccess(response));
  } catch (error) {
    console.error('Send Invoice API Error:', error);
    yield put(sendInvoiceFailure(error.message || 'Failed to send invoice'));
  }
}

export default function* sendInvoiceWatcher() {
  yield takeLatest('sendInvoice/sendInvoiceRequest', sendInvoiceSaga);
}
