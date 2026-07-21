import { call, put, takeEvery } from "redux-saga/effects"
import { SEARCH_INVOICE_CONTRACTS, GET_ALL_CONTRACTS_WITH_INVOICES, ADD_INVOICE } from "./actionTypes"
import {
  searchInvoiceContractsSuccessful,
  searchInvoiceContractsFailed,
  getAllContractsWithInvoicesSuccessful,
  getAllContractsWithInvoicesFailed,
  addInvoiceSuccessful,
  addInvoiceFailed,
} from "./actions"
import { getJwtSearchContracts, getJwtAllContractsWithInvoices, postJwtAddInvoice } from "helpers/fakebackend_helper"

// Search contracts saga for invoice
function* searchInvoiceContractsSaga({ payload: searchParams }) {
  try {
    // Build query string from search params
    const queryParams = new URLSearchParams()
    
    if (searchParams.seller) queryParams.append("seller_name", searchParams.seller)
    if (searchParams.buyer) queryParams.append("buyer_name", searchParams.buyer)
    if (searchParams.commodity) queryParams.append("commodity", searchParams.commodity)
    if (searchParams.price) queryParams.append("price", searchParams.price)
    if (searchParams.contractno) queryParams.append("contract_number", searchParams.contractno)
    if (searchParams.contractDeliveryStartDate) queryParams.append("delivery_start_date", searchParams.contractDeliveryStartDate)
    if (searchParams.contractDeliveryendDate) queryParams.append("delivery_end_date", searchParams.contractDeliveryendDate)
    
    const queryString = queryParams.toString()
    
    const response = yield call(getJwtSearchContracts, queryString)
    yield put(searchInvoiceContractsSuccessful(response))
  } catch (error) {
    yield put(searchInvoiceContractsFailed(error.response?.data?.message || error.message))
  }
}

// Get all contracts with invoices saga
function* getAllContractsWithInvoicesSaga() {
  try {
    const response = yield call(getJwtAllContractsWithInvoices)
    yield put(getAllContractsWithInvoicesSuccessful(response))
  } catch (error) {
    yield put(getAllContractsWithInvoicesFailed(error.response?.data?.message || error.message))
  }
}

// Add invoice saga
function* addInvoiceSaga({ payload: invoiceData }) {
  try {
    const response = yield call(postJwtAddInvoice, invoiceData)
    yield put(addInvoiceSuccessful(response))
  } catch (error) {
    yield put(addInvoiceFailed(error.response?.data?.message || error.message))
  }
}

function* sendNewInvoiceSaga() {
  yield takeEvery(SEARCH_INVOICE_CONTRACTS, searchInvoiceContractsSaga)
  yield takeEvery(GET_ALL_CONTRACTS_WITH_INVOICES, getAllContractsWithInvoicesSaga)
  yield takeEvery(ADD_INVOICE, addInvoiceSaga)
}

export default sendNewInvoiceSaga
