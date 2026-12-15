import { call, put, takeLatest } from 'redux-saga/effects';
import { amendInvoiceApi } from './amendInvoiceApi';
import {
    amendInvoiceRequest,
    amendInvoiceSuccess,
    amendInvoiceFailure,
} from './amendInvoiceSlice';

/**
 * Worker Saga: Amend Invoice
 */
function* amendInvoiceSaga(action) {
    try {
        const { invoiceId, invoiceData } = action.payload;
        const response = yield call(amendInvoiceApi, invoiceId, invoiceData);
        yield put(amendInvoiceSuccess(response));
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to amend invoice';
        yield put(amendInvoiceFailure(errorMessage));
    }
}

/**
 * Watcher Saga
 */
export function* watchAmendInvoice() {
    yield takeLatest(amendInvoiceRequest.type, amendInvoiceSaga);
}
