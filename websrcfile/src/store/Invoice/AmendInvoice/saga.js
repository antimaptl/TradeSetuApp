import { call, put, takeEvery } from "redux-saga/effects"
import { SEARCH_AMEND_INVOICE_CONTRACTS, GET_ALL_CONTRACTS_WITH_INVOICES_AMEND, UPDATE_INVOICE } from "./actionTypes"
import {
  searchAmendInvoiceContractsSuccessful,
  searchAmendInvoiceContractsFailed,
  getAllContractsWithInvoicesAmendSuccessful,
  getAllContractsWithInvoicesAmendFailed,
  updateInvoiceSuccessful,
  updateInvoiceFailed,
} from "./actions"
import { getJwtSearchContracts, getJwtAllContractsWithInvoices, putJwtUpdateInvoice } from "helpers/fakebackend_helper"

// Search contracts saga for amending invoice
function* searchAmendInvoiceContractsSaga({ payload: searchParams }) {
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
    
    yield put(searchAmendInvoiceContractsSuccessful(filteredContracts))
  } catch (error) {
    yield put(searchAmendInvoiceContractsFailed(error.response?.data?.message || error.message))
  }
}

// Get all contracts with invoices saga
function* getAllContractsWithInvoicesAmendSaga() {
  try {
    const response = yield call(getJwtAllContractsWithInvoices)
    yield put(getAllContractsWithInvoicesAmendSuccessful(response))
  } catch (error) {
    yield put(getAllContractsWithInvoicesAmendFailed(error.response?.data?.message || error.message))
  }
}

// Update invoice saga
function* updateInvoiceSaga({ payload: { invoiceId, invoiceData } }) {
  try {
    const response = yield call(putJwtUpdateInvoice, invoiceId, invoiceData)
    yield put(updateInvoiceSuccessful(response))
  } catch (error) {
    yield put(updateInvoiceFailed(error.response?.data?.message || error.message))
  }
}

function* amendInvoiceSaga() {
  yield takeEvery(SEARCH_AMEND_INVOICE_CONTRACTS, searchAmendInvoiceContractsSaga)
  yield takeEvery(GET_ALL_CONTRACTS_WITH_INVOICES_AMEND, getAllContractsWithInvoicesAmendSaga)
  yield takeEvery(UPDATE_INVOICE, updateInvoiceSaga)
}

export default amendInvoiceSaga
