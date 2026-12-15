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

export const getAmendRequests = () => ({
  type: GET_AMEND_REQUESTS,
})

export const getAmendRequestsSuccess = data => ({
  type: GET_AMEND_REQUESTS_SUCCESS,
  payload: data,
})

export const getAmendRequestsFailed = error => ({
  type: GET_AMEND_REQUESTS_FAILED,
  payload: error,
})

export const clearAmendRequestsState = () => ({
  type: CLEAR_AMEND_REQUESTS_STATE,
})

// payload: { id, action, remarks }
export const respondAmendment = payload => ({
  type: RESPOND_AMENDMENT,
  payload,
})

export const respondAmendmentSuccess = data => ({
  type: RESPOND_AMENDMENT_SUCCESS,
  payload: data,
})

export const respondAmendmentFailed = error => ({
  type: RESPOND_AMENDMENT_FAILED,
  payload: error,
})

export const clearRespondState = () => ({
  type: CLEAR_RESPOND_STATE,
})
