import {
  GET_CANCEL_REQUESTS,
  GET_CANCEL_REQUESTS_SUCCESS,
  GET_CANCEL_REQUESTS_FAILED,
  CLEAR_CANCEL_REQUESTS_STATE,
  ACKNOWLEDGE_CANCELLATION,
  ACKNOWLEDGE_CANCELLATION_SUCCESS,
  ACKNOWLEDGE_CANCELLATION_FAILED,
} from "./actionTypes"

const INIT_STATE = {
  cancelRequests: [],
  total: 0,
  loading: false,
  error: null,
  acknowledgeLoading: false,
  acknowledgeSuccess: false,
  acknowledgeError: null,
}

const CancelRequests = (state = INIT_STATE, action) => {
  switch (action.type) {
    case GET_CANCEL_REQUESTS:
      return { ...state, loading: true, error: null }

    case GET_CANCEL_REQUESTS_SUCCESS:
      return {
        ...state,
        loading: false,
        cancelRequests: action.payload.data || [],
        total: action.payload.total || 0,
      }

    case GET_CANCEL_REQUESTS_FAILED:
      return { ...state, loading: false, error: action.payload }

    case CLEAR_CANCEL_REQUESTS_STATE:
      return INIT_STATE

    case ACKNOWLEDGE_CANCELLATION:
      return { ...state, acknowledgeLoading: true, acknowledgeSuccess: false, acknowledgeError: null }

    case ACKNOWLEDGE_CANCELLATION_SUCCESS:
      return { ...state, acknowledgeLoading: false, acknowledgeSuccess: true }

    case ACKNOWLEDGE_CANCELLATION_FAILED:
      return { ...state, acknowledgeLoading: false, acknowledgeError: action.payload }

    default:
      return state
  }
}

export default CancelRequests
