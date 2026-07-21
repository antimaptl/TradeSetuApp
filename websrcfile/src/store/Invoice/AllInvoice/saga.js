import { call, put, takeEvery } from "redux-saga/effects"
import { GET_ALL_INVOICES } from "./actionTypes"
import { getAllInvoicesSuccessful, getAllInvoicesFailed } from "./actions"
import { getJwtAllInvoices } from "helpers/fakebackend_helper"

function* getAllInvoicesSaga() {
  try {
    const response = yield call(getJwtAllInvoices)
    const invoices = response?.data || response || []
    yield put(getAllInvoicesSuccessful(invoices))
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || "Failed to fetch invoices"
    yield put(getAllInvoicesFailed(errorMessage))
  }
}

function* allInvoiceSaga() {
  yield takeEvery(GET_ALL_INVOICES, getAllInvoicesSaga)
}

export default allInvoiceSaga
