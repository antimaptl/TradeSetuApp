import {
  GET_ALL_INVOICES,
  GET_ALL_INVOICES_SUCCESSFUL,
  GET_ALL_INVOICES_FAILED,
  CLEAR_ALL_INVOICES_STATE,
} from "./actionTypes"

const initialState = {
  invoices: [],
  loading: false,
  error: null,
}

const allInvoiceReducer = (state = initialState, action) => {
  switch (action.type) {
    case GET_ALL_INVOICES:
      return {
        ...state,
        loading: true,
        error: null,
      }

    case GET_ALL_INVOICES_SUCCESSFUL:
      return {
        ...state,
        loading: false,
        invoices: action.payload || [],
        error: null,
      }

    case GET_ALL_INVOICES_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
      }

    case CLEAR_ALL_INVOICES_STATE:
      return {
        ...state,
        invoices: [],
        loading: false,
        error: null,
      }

    default:
      return state
  }
}

export default allInvoiceReducer
