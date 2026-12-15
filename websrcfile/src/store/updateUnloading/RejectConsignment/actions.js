import {
  SUBMIT_REJECT_CONSIGNMENT,
  SUBMIT_REJECT_CONSIGNMENT_SUCCESSFUL,
  SUBMIT_REJECT_CONSIGNMENT_FAILED,
  CLEAR_REJECT_CONSIGNMENT_STATE,
  GET_ALL_REJECTED_CONSIGNMENTS,
  GET_ALL_REJECTED_CONSIGNMENTS_SUCCESS,
  GET_ALL_REJECTED_CONSIGNMENTS_FAILED,
  SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE,
  SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE_SUCCESS,
  SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE_FAILED,
  SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION,
  SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION_SUCCESS,
  SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION_FAILED,
} from "./actionTypes"

export const submitRejectConsignment = (unloadingId, rejectionData) => ({
  type: SUBMIT_REJECT_CONSIGNMENT,
  payload: { unloadingId, rejectionData },
})
export const submitRejectConsignmentSuccessful = response => ({
  type: SUBMIT_REJECT_CONSIGNMENT_SUCCESSFUL,
  payload: response,
})
export const submitRejectConsignmentFailed = error => ({
  type: SUBMIT_REJECT_CONSIGNMENT_FAILED,
  payload: error,
})
export const clearRejectConsignmentState = () => ({
  type: CLEAR_REJECT_CONSIGNMENT_STATE,
})

export const getAllRejectedConsignments = (unloadingId) => ({
  type: GET_ALL_REJECTED_CONSIGNMENTS,
  payload: { unloadingId },
})
export const getAllRejectedConsignmentsSuccess = (list) => ({
  type: GET_ALL_REJECTED_CONSIGNMENTS_SUCCESS,
  payload: list,
})
export const getAllRejectedConsignmentsFailed = (error) => ({
  type: GET_ALL_REJECTED_CONSIGNMENTS_FAILED,
  payload: error,
})

export const submitRejectConsignmentSellerResponse = (unloadingId, rejectionId, response) => ({
  type: SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE,
  payload: { unloadingId, rejectionId, response },
})
export const submitRejectConsignmentSellerResponseSuccess = (rejection) => ({
  type: SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE_SUCCESS,
  payload: rejection,
})
export const submitRejectConsignmentSellerResponseFailed = (error) => ({
  type: SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE_FAILED,
  payload: error,
})

export const submitRejectConsignmentBuyerRevision = (unloadingId, rejectionId, revisionData) => ({
  type: SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION,
  payload: { unloadingId, rejectionId, revisionData },
})
export const submitRejectConsignmentBuyerRevisionSuccess = (rejection) => ({
  type: SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION_SUCCESS,
  payload: rejection,
})
export const submitRejectConsignmentBuyerRevisionFailed = (error) => ({
  type: SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION_FAILED,
  payload: error,
})
