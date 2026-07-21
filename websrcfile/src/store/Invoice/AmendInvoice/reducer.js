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

const initialState = {
  searchResults: [],
  loading: false,
  error: null,
  success: false,
  contracts: [],
  contractsLoading: false,
  contractsError: null,
  updateLoading: false,
  updateError: null,
  updateSuccess: false,
  updatedInvoice: null,
}

const amendInvoiceReducer = (state = initialState, action) => {
  switch (action.type) {
    case SEARCH_AMEND_INVOICE_CONTRACTS:
      return {
        ...state,
        loading: true,
        error: null,
        success: false,
      }

    case SEARCH_AMEND_INVOICE_CONTRACTS_SUCCESSFUL:
      return {
        ...state,
        searchResults: action.payload,
        loading: false,
        success: true,
        error: null,
      }

    case SEARCH_AMEND_INVOICE_CONTRACTS_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
        success: false,
      }

    case CLEAR_SEARCH_AMEND_INVOICE_CONTRACTS_STATE:
      return {
        ...state,
        searchResults: [],
        loading: false,
        error: null,
        success: false,
      }

    case GET_ALL_CONTRACTS_WITH_INVOICES_AMEND:
      return {
        ...state,
        contractsLoading: true,
        contractsError: null,
      }

    case GET_ALL_CONTRACTS_WITH_INVOICES_AMEND_SUCCESSFUL:
      return {
        ...state,
        contracts: action.payload,
        contractsLoading: false,
        contractsError: null,
      }

    case GET_ALL_CONTRACTS_WITH_INVOICES_AMEND_FAILED:
      return {
        ...state,
        contractsLoading: false,
        contractsError: action.payload,
      }

    case UPDATE_INVOICE:
      return {
        ...state,
        updateLoading: true,
        updateError: null,
        updateSuccess: false,
      }

    case UPDATE_INVOICE_SUCCESSFUL:
      return {
        ...state,
        updateLoading: false,
        updateSuccess: true,
        updateError: null,
        updatedInvoice: action.payload,
      }

    case UPDATE_INVOICE_FAILED:
      return {
        ...state,
        updateLoading: false,
        updateError: action.payload,
        updateSuccess: false,
      }

    case CLEAR_UPDATE_INVOICE_STATE:
      return {
        ...state,
        updateLoading: false,
        updateError: null,
        updateSuccess: false,
        updatedInvoice: null,
      }

    default:
      return state
  }
}

export default amendInvoiceReducer
