import {
  SEARCH_INVOICE_CONTRACTS,
  SEARCH_INVOICE_CONTRACTS_SUCCESSFUL,
  SEARCH_INVOICE_CONTRACTS_FAILED,
  CLEAR_SEARCH_INVOICE_CONTRACTS_STATE,
  GET_ALL_CONTRACTS_WITH_INVOICES,
  GET_ALL_CONTRACTS_WITH_INVOICES_SUCCESSFUL,
  GET_ALL_CONTRACTS_WITH_INVOICES_FAILED,
  ADD_INVOICE,
  ADD_INVOICE_SUCCESSFUL,
  ADD_INVOICE_FAILED,
  CLEAR_ADD_INVOICE_STATE,
} from "./actionTypes"

// Search contracts for invoice
export const searchInvoiceContracts = (searchParams) => ({
  type: SEARCH_INVOICE_CONTRACTS,
  payload: searchParams,
})

export const searchInvoiceContractsSuccessful = (contracts) => ({
  type: SEARCH_INVOICE_CONTRACTS_SUCCESSFUL,
  payload: contracts,
})

export const searchInvoiceContractsFailed = (error) => ({
  type: SEARCH_INVOICE_CONTRACTS_FAILED,
  payload: error,
})

export const clearSearchInvoiceContractsState = () => ({
  type: CLEAR_SEARCH_INVOICE_CONTRACTS_STATE,
})

// Get all contracts with invoices
export const getAllContractsWithInvoices = () => ({
  type: GET_ALL_CONTRACTS_WITH_INVOICES,
})

export const getAllContractsWithInvoicesSuccessful = (contracts) => ({
  type: GET_ALL_CONTRACTS_WITH_INVOICES_SUCCESSFUL,
  payload: contracts,
})

export const getAllContractsWithInvoicesFailed = (error) => ({
  type: GET_ALL_CONTRACTS_WITH_INVOICES_FAILED,
  payload: error,
})

// Add invoice
export const addInvoice = (invoiceData) => ({
  type: ADD_INVOICE,
  payload: invoiceData,
})

export const addInvoiceSuccessful = (invoice) => ({
  type: ADD_INVOICE_SUCCESSFUL,
  payload: invoice,
})

export const addInvoiceFailed = (error) => ({
  type: ADD_INVOICE_FAILED,
  payload: error,
})

export const clearAddInvoiceState = () => ({
  type: CLEAR_ADD_INVOICE_STATE,
})
