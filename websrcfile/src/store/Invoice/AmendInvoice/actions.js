import {
  SEARCH_AMEND_INVOICE_CONTRACTS,
  SEARCH_AMEND_INVOICE_CONTRACTS_SUCCESSFUL,
  SEARCH_AMEND_INVOICE_CONTRACTS_FAILED,
  CLEAR_SEARCH_AMEND_INVOICE_CONTRACTS_STATE,
  GET_ALL_CONTRACTS_WITH_INVOICES_AMEND,
  GET_ALL_CONTRACTS_WITH_INVOICES_AMEND_SUCCESSFUL,
  GET_ALL_CONTRACTS_WITH_INVOICES_AMEND_FAILED,
  UPDATE_INVOICE,
  UPDATE_INVOICE_SUCCESSFUL,
  UPDATE_INVOICE_FAILED,
  CLEAR_UPDATE_INVOICE_STATE,
} from "./actionTypes"

// Search contracts for amending invoice
export const searchAmendInvoiceContracts = (searchParams) => ({
  type: SEARCH_AMEND_INVOICE_CONTRACTS,
  payload: searchParams,
})

export const searchAmendInvoiceContractsSuccessful = (contracts) => ({
  type: SEARCH_AMEND_INVOICE_CONTRACTS_SUCCESSFUL,
  payload: contracts,
})

export const searchAmendInvoiceContractsFailed = (error) => ({
  type: SEARCH_AMEND_INVOICE_CONTRACTS_FAILED,
  payload: error,
})

export const clearSearchAmendInvoiceContractsState = () => ({
  type: CLEAR_SEARCH_AMEND_INVOICE_CONTRACTS_STATE,
})

// Get all contracts with invoices for amendment
export const getAllContractsWithInvoicesAmend = () => ({
  type: GET_ALL_CONTRACTS_WITH_INVOICES_AMEND,
})

export const getAllContractsWithInvoicesAmendSuccessful = (contracts) => ({
  type: GET_ALL_CONTRACTS_WITH_INVOICES_AMEND_SUCCESSFUL,
  payload: contracts,
})

export const getAllContractsWithInvoicesAmendFailed = (error) => ({
  type: GET_ALL_CONTRACTS_WITH_INVOICES_AMEND_FAILED,
  payload: error,
})

// Update invoice
export const updateInvoice = (invoiceId, invoiceData) => ({
  type: UPDATE_INVOICE,
  payload: { invoiceId, invoiceData },
})

export const updateInvoiceSuccessful = (invoice) => ({
  type: UPDATE_INVOICE_SUCCESSFUL,
  payload: invoice,
})

export const updateInvoiceFailed = (error) => ({
  type: UPDATE_INVOICE_FAILED,
  payload: error,
})

export const clearUpdateInvoiceState = () => ({
  type: CLEAR_UPDATE_INVOICE_STATE,
})
