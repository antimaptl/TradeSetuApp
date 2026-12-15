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

const initialState = {
  searchResults: [],
  loading: false,
  error: null,
  success: false,
  contracts: [],
  contractsLoading: false,
  contractsError: null,
  addLoading: false,
  addError: null,
  addSuccess: false,
  addedInvoice: null,
}

const sendNewInvoiceReducer = (state = initialState, action) => {
  switch (action.type) {
    case SEARCH_INVOICE_CONTRACTS:
      return {
        ...state,
        loading: true,
        error: null,
        success: false,
      }

    case SEARCH_INVOICE_CONTRACTS_SUCCESSFUL:
      return {
        ...state,
        searchResults: action.payload,
        loading: false,
        success: true,
        error: null,
      }

    case SEARCH_INVOICE_CONTRACTS_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
        success: false,
      }

    case CLEAR_SEARCH_INVOICE_CONTRACTS_STATE:
      return {
        ...state,
        searchResults: [],
        loading: false,
        error: null,
        success: false,
      }

    case GET_ALL_CONTRACTS_WITH_INVOICES:
      return {
        ...state,
        contractsLoading: true,
        contractsError: null,
      }

    case GET_ALL_CONTRACTS_WITH_INVOICES_SUCCESSFUL:
      return {
        ...state,
        contracts: action.payload,
        contractsLoading: false,
        contractsError: null,
      }

    case GET_ALL_CONTRACTS_WITH_INVOICES_FAILED:
      return {
        ...state,
        contractsLoading: false,
        contractsError: action.payload,
      }

    case ADD_INVOICE:
      return {
        ...state,
        addLoading: true,
        addError: null,
        addSuccess: false,
      }

    case ADD_INVOICE_SUCCESSFUL:
      return {
        ...state,
        addLoading: false,
        addSuccess: true,
        addError: null,
        addedInvoice: action.payload,
      }

    case ADD_INVOICE_FAILED:
      return {
        ...state,
        addLoading: false,
        addError: action.payload,
        addSuccess: false,
      }

    case CLEAR_ADD_INVOICE_STATE:
      return {
        ...state,
        addLoading: false,
        addError: null,
        addSuccess: false,
        addedInvoice: null,
      }

    default:
      return state
  }
}

export default sendNewInvoiceReducer
