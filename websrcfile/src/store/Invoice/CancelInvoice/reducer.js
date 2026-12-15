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

const initialState = {
  searchResults: [],
  loading: false,
  error: null,
  success: false,
  contracts: [],
  contractsLoading: false,
  contractsError: null,
  deleteLoading: false,
  deleteError: null,
  deleteSuccess: false,
  deletedInvoiceId: null,
}

const cancelInvoiceReducer = (state = initialState, action) => {
  switch (action.type) {
    case SEARCH_CANCEL_INVOICE_CONTRACTS:
      return {
        ...state,
        loading: true,
        error: null,
        success: false,
      }

    case SEARCH_CANCEL_INVOICE_CONTRACTS_SUCCESSFUL:
      return {
        ...state,
        searchResults: action.payload,
        loading: false,
        success: true,
        error: null,
      }

    case SEARCH_CANCEL_INVOICE_CONTRACTS_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
        success: false,
      }

    case CLEAR_SEARCH_CANCEL_INVOICE_CONTRACTS_STATE:
      return {
        ...state,
        searchResults: [],
        loading: false,
        error: null,
        success: false,
      }

    case GET_ALL_CONTRACTS_WITH_INVOICES_CANCEL:
      return {
        ...state,
        contractsLoading: true,
        contractsError: null,
      }

    case GET_ALL_CONTRACTS_WITH_INVOICES_CANCEL_SUCCESSFUL:
      return {
        ...state,
        contracts: action.payload,
        contractsLoading: false,
        contractsError: null,
      }

    case GET_ALL_CONTRACTS_WITH_INVOICES_CANCEL_FAILED:
      return {
        ...state,
        contractsLoading: false,
        contractsError: action.payload,
      }

    case DELETE_INVOICE:
      return {
        ...state,
        deleteLoading: true,
        deleteError: null,
        deleteSuccess: false,
      }

    case DELETE_INVOICE_SUCCESSFUL:
      return {
        ...state,
        deleteLoading: false,
        deleteSuccess: true,
        deleteError: null,
        deletedInvoiceId: action.payload,
      }

    case DELETE_INVOICE_FAILED:
      return {
        ...state,
        deleteLoading: false,
        deleteError: action.payload,
        deleteSuccess: false,
      }

    case CLEAR_DELETE_INVOICE_STATE:
      return {
        ...state,
        deleteLoading: false,
        deleteError: null,
        deleteSuccess: false,
        deletedInvoiceId: null,
      }

    default:
      return state
  }
}

export default cancelInvoiceReducer
