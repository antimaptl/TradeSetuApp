import {
  GET_CANCEL_REQUESTS,
  GET_CANCEL_REQUESTS_SUCCESS,
  GET_CANCEL_REQUESTS_FAILED,
  CLEAR_CANCEL_REQUESTS_STATE,
  ACKNOWLEDGE_CANCELLATION,
  ACKNOWLEDGE_CANCELLATION_SUCCESS,
  ACKNOWLEDGE_CANCELLATION_FAILED,
} from "./actionTypes"

export const getCancelRequests = () => ({
  type: GET_CANCEL_REQUESTS,
})

export const getCancelRequestsSuccess = (data) => ({
  type: GET_CANCEL_REQUESTS_SUCCESS,
  payload: data,
})

export const getCancelRequestsFailed = (error) => ({
  type: GET_CANCEL_REQUESTS_FAILED,
  payload: error,
})

export const clearCancelRequestsState = () => ({
  type: CLEAR_CANCEL_REQUESTS_STATE,
})

export const acknowledgeCancellation = (payload) => ({
  type: ACKNOWLEDGE_CANCELLATION,
  payload,
})

export const acknowledgeCancellationSuccess = (data) => ({
  type: ACKNOWLEDGE_CANCELLATION_SUCCESS,
  payload: data,
})

export const acknowledgeCancellationFailed = (error) => ({
  type: ACKNOWLEDGE_CANCELLATION_FAILED,
  payload: error,
})
