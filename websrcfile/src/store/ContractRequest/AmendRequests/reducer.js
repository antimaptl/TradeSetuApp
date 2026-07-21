import {
  GET_AMEND_REQUESTS,
  GET_AMEND_REQUESTS_SUCCESS,
  GET_AMEND_REQUESTS_FAILED,
  CLEAR_AMEND_REQUESTS_STATE,
  RESPOND_AMENDMENT,
  RESPOND_AMENDMENT_SUCCESS,
  RESPOND_AMENDMENT_FAILED,
  CLEAR_RESPOND_STATE,
} from "./actionTypes"

const INIT_STATE = {
  // List
  amendRequests: [],
  total: 0,
  listLoading: false,
  listError: null,
  // Respond
  respondLoading: false,
  respondSuccess: false,
  respondError: null,
  respondData: null,
}

const AmendRequests = (state = INIT_STATE, action) => {
  switch (action.type) {
    case GET_AMEND_REQUESTS:
      return { ...state, listLoading: true, listError: null }

    case GET_AMEND_REQUESTS_SUCCESS:
      return {
        ...state,
        listLoading: false,
        amendRequests: action.payload.data || action.payload || [],
        total: action.payload.total || (action.payload.data || action.payload || []).length,
      }

    case GET_AMEND_REQUESTS_FAILED:
      return { ...state, listLoading: false, listError: action.payload }

    case CLEAR_AMEND_REQUESTS_STATE:
      return INIT_STATE

    case RESPOND_AMENDMENT:
      return { ...state, respondLoading: true, respondSuccess: false, respondError: null }

    case RESPOND_AMENDMENT_SUCCESS:
      return {
        ...state,
        respondLoading: false,
        respondSuccess: true,
        respondData: action.payload,
      }

    case RESPOND_AMENDMENT_FAILED:
      return { ...state, respondLoading: false, respondError: action.payload }

    case CLEAR_RESPOND_STATE:
      return {
        ...state,
        respondLoading: false,
        respondSuccess: false,
        respondError: null,
        respondData: null,
      }

    default:
      return state
  }
}

export default AmendRequests
