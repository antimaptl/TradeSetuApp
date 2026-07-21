import {
  GET_ALL_INVOICES,
  GET_ALL_INVOICES_SUCCESSFUL,
  GET_ALL_INVOICES_FAILED,
  CLEAR_ALL_INVOICES_STATE,
} from "./actionTypes"

export const getAllInvoices = () => ({
  type: GET_ALL_INVOICES,
})

export const getAllInvoicesSuccessful = invoices => ({
  type: GET_ALL_INVOICES_SUCCESSFUL,
  payload: invoices,
})

export const getAllInvoicesFailed = error => ({
  type: GET_ALL_INVOICES_FAILED,
  payload: error,
})

export const clearAllInvoicesState = () => ({
  type: CLEAR_ALL_INVOICES_STATE,
})
