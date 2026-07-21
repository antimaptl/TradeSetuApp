import {
  SEARCH_CANCEL_INVOICE_CONTRACTS,
  SEARCH_CANCEL_INVOICE_CONTRACTS_SUCCESSFUL,
  SEARCH_CANCEL_INVOICE_CONTRACTS_FAILED,
  CLEAR_SEARCH_CANCEL_INVOICE_CONTRACTS_STATE,
  GET_ALL_CONTRACTS_WITH_INVOICES_CANCEL,
  GET_ALL_CONTRACTS_WITH_INVOICES_CANCEL_SUCCESSFUL,
  GET_ALL_CONTRACTS_WITH_INVOICES_CANCEL_FAILED,
  DELETE_INVOICE,
  DELETE_INVOICE_SUCCESSFUL,
  DELETE_INVOICE_FAILED,
  CLEAR_DELETE_INVOICE_STATE,
} from "./actionTypes"

// Search contracts for canceling invoice
export const searchCancelInvoiceContracts = (searchParams) => ({
  type: SEARCH_CANCEL_INVOICE_CONTRACTS,
  payload: searchParams,
})

export const searchCancelInvoiceContractsSuccessful = (contracts) => ({
  type: SEARCH_CANCEL_INVOICE_CONTRACTS_SUCCESSFUL,
  payload: contracts,
})

export const searchCancelInvoiceContractsFailed = (error) => ({
  type: SEARCH_CANCEL_INVOICE_CONTRACTS_FAILED,
  payload: error,
})

export const clearSearchCancelInvoiceContractsState = () => ({
  type: CLEAR_SEARCH_CANCEL_INVOICE_CONTRACTS_STATE,
})

// Get all contracts with invoices for cancel
export const getAllContractsWithInvoicesCancel = () => ({
  type: GET_ALL_CONTRACTS_WITH_INVOICES_CANCEL,
})

export const getAllContractsWithInvoicesCancelSuccessful = (contracts) => ({
  type: GET_ALL_CONTRACTS_WITH_INVOICES_CANCEL_SUCCESSFUL,
  payload: contracts,
})

export const getAllContractsWithInvoicesCancelFailed = (error) => ({
  type: GET_ALL_CONTRACTS_WITH_INVOICES_CANCEL_FAILED,
  payload: error,
})

// Delete invoice
export const deleteInvoice = (invoiceId) => ({
  type: DELETE_INVOICE,
  payload: invoiceId,
})

export const deleteInvoiceSuccessful = (invoiceId) => ({
  type: DELETE_INVOICE_SUCCESSFUL,
  payload: invoiceId,
})

export const deleteInvoiceFailed = (error) => ({
  type: DELETE_INVOICE_FAILED,
  payload: error,
})

export const clearDeleteInvoiceState = () => ({
  type: CLEAR_DELETE_INVOICE_STATE,
})
