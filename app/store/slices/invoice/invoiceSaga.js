import { call, put, takeLatest } from 'redux-saga/effects';
import {
    getAllInvoicesRequest,
    getAllInvoicesSuccess,
    getAllInvoicesFailure,
    getInvoiceByIdRequest,
    getInvoiceByIdSuccess,
    getInvoiceByIdFailure,
    addInvoiceRequest,
    addInvoiceSuccess,
    addInvoiceFailure,
    updateInvoiceRequest,
    updateInvoiceSuccess,
    updateInvoiceFailure,
    deleteInvoiceRequest,
    deleteInvoiceSuccess,
    deleteInvoiceFailure,
    searchInvoiceRequest,
    searchInvoiceSuccess,
    searchInvoiceFailure,
} from './invoiceSlice';
import {
    getAllInvoicesApi,
    getInvoiceByIdApi,
    addInvoiceApi,
    updateInvoiceApi,
    deleteInvoiceApi,
    searchInvoiceApi,
} from '../../../services/api/invoice/invoiceApi';

// Get All Invoices
function* getAllInvoicesSaga() {
    try {
        const response = yield call(getAllInvoicesApi);
        console.log('Get All Invoices API Response:', JSON.stringify(response.data || response, null, 2));
        const invoices = response.data || [];
        yield put(getAllInvoicesSuccess(invoices));
    } catch (error) {
        console.error('Get All Invoices API Error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch invoices';
        yield put(getAllInvoicesFailure(errorMessage));
    }
}

// Get Invoice by ID
function* getInvoiceByIdSaga(action) {
    try {
        const response = yield call(getInvoiceByIdApi, action.payload);
        const invoice = response.data || null;
        yield put(getInvoiceByIdSuccess(invoice));
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch invoice details';
        yield put(getInvoiceByIdFailure(errorMessage));
    }
}

// Add Invoice
function* addInvoiceSaga(action) {
    try {
        const response = yield call(addInvoiceApi, action.payload);
        const newInvoice = response.data.invoice || response.data;
        yield put(addInvoiceSuccess(newInvoice));
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to create invoice';
        yield put(addInvoiceFailure(errorMessage));
    }
}

// Update Invoice
function* updateInvoiceSaga(action) {
    try {
        const { id, data } = action.payload;
        const response = yield call(updateInvoiceApi, id, data);
        const updatedInvoice = response.data.invoice || response.data;
        yield put(updateInvoiceSuccess(updatedInvoice));
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to update invoice';
        yield put(updateInvoiceFailure(errorMessage));
    }
}

// Delete Invoice
function* deleteInvoiceSaga(action) {
    try {
        yield call(deleteInvoiceApi, action.payload);
        yield put(deleteInvoiceSuccess(action.payload));
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to delete invoice';
        yield put(deleteInvoiceFailure(errorMessage));
    }
}

// Search Invoices
function* searchInvoiceSaga(action) {
    try {
        const response = yield call(searchInvoiceApi, action.payload);
        const results = response.data || [];
        yield put(searchInvoiceSuccess(results));
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to search invoices';
        yield put(searchInvoiceFailure(errorMessage));
    }
}

// Watcher Saga
export default function* invoiceSaga() {
    yield takeLatest(getAllInvoicesRequest.type, getAllInvoicesSaga);
    yield takeLatest(getInvoiceByIdRequest.type, getInvoiceByIdSaga);
    yield takeLatest(addInvoiceRequest.type, addInvoiceSaga);
    yield takeLatest(updateInvoiceRequest.type, updateInvoiceSaga);
    yield takeLatest(deleteInvoiceRequest.type, deleteInvoiceSaga);
    yield takeLatest(searchInvoiceRequest.type, searchInvoiceSaga);
}
