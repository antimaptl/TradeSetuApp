import { call, put, takeEvery } from "redux-saga/effects"
import { SEARCH_CANCEL_INVOICE_CONTRACTS, GET_ALL_CONTRACTS_WITH_INVOICES_CANCEL, DELETE_INVOICE } from "./actionTypes"
import {
  searchCancelInvoiceContractsSuccessful,
  searchCancelInvoiceContractsFailed,
  getAllContractsWithInvoicesCancelSuccessful,
  getAllContractsWithInvoicesCancelFailed,
  deleteInvoiceSuccessful,
  deleteInvoiceFailed,
} from "./actions"
import { getJwtSearchContracts, getJwtAllContractsWithInvoices, deleteJwtInvoice } from "helpers/fakebackend_helper"

// Search contracts saga for canceling invoice
function* searchCancelInvoiceContractsSaga({ payload: searchParams }) {
  try {
    // Use contracts-with-invoices endpoint to get invoice details
    // First get all contracts with invoices
    const allContracts = yield call(getJwtAllContractsWithInvoices)
    
    // Filter based on search params
    let filteredContracts = allContracts
    
    if (searchParams.seller) {
      filteredContracts = filteredContracts.filter(contract => 
        contract.seller_name?.toLowerCase().includes(searchParams.seller.toLowerCase())
      )
    }
    if (searchParams.buyer) {
      filteredContracts = filteredContracts.filter(contract => 
        contract.buyer_name?.toLowerCase().includes(searchParams.buyer.toLowerCase())
      )
    }
    if (searchParams.commodity) {
      filteredContracts = filteredContracts.filter(contract => {
        const commodities = contract.commodityDetails || contract.commodity_details || []
        return commodities.some(c => 
          c.commodity_name?.toLowerCase().includes(searchParams.commodity.toLowerCase())
        )
      })
    }
    if (searchParams.price) {
      filteredContracts = filteredContracts.filter(contract => {
        const commodities = contract.commodityDetails || contract.commodity_details || []
        return commodities.some(c => c.price == searchParams.price)
      })
    }
    if (searchParams.contractno) {
      filteredContracts = filteredContracts.filter(contract => 
        contract.contract_number?.toLowerCase().includes(searchParams.contractno.toLowerCase())
      )
    }
    if (searchParams.contractDeliveryStartDate) {
      filteredContracts = filteredContracts.filter(contract => 
        contract.delivery_period_from >= searchParams.contractDeliveryStartDate
      )
    }
    if (searchParams.contractDeliveryendDate) {
      filteredContracts = filteredContracts.filter(contract => 
        contract.delivery_period_to <= searchParams.contractDeliveryendDate
      )
    }
    
    yield put(searchCancelInvoiceContractsSuccessful(filteredContracts))
  } catch (error) {
    yield put(searchCancelInvoiceContractsFailed(error.response?.data?.message || error.message))
  }
}

// Get all contracts with invoices saga
function* getAllContractsWithInvoicesCancelSaga() {
  try {
    const response = yield call(getJwtAllContractsWithInvoices)
    yield put(getAllContractsWithInvoicesCancelSuccessful(response))
  } catch (error) {
    yield put(getAllContractsWithInvoicesCancelFailed(error.response?.data?.message || error.message))
  }
}

// Delete invoice saga
function* deleteInvoiceSaga({ payload: invoiceId }) {
  try {
    yield call(deleteJwtInvoice, invoiceId)
    yield put(deleteInvoiceSuccessful(invoiceId))
  } catch (error) {
    yield put(deleteInvoiceFailed(error.response?.data?.message || error.message))
  }
}

function* cancelInvoiceSaga() {
  yield takeEvery(SEARCH_CANCEL_INVOICE_CONTRACTS, searchCancelInvoiceContractsSaga)
  yield takeEvery(GET_ALL_CONTRACTS_WITH_INVOICES_CANCEL, getAllContractsWithInvoicesCancelSaga)
  yield takeEvery(DELETE_INVOICE, deleteInvoiceSaga)
}

export default cancelInvoiceSaga
