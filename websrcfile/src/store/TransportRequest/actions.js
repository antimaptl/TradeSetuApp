import * as actionTypes from "./actionTypes"

// Create Transport Request
export const createTransportRequest = (data) => ({
  type: actionTypes.CREATE_TRANSPORT_REQUEST,
  payload: data,
})

export const createTransportRequestSuccess = (data) => ({
  type: actionTypes.CREATE_TRANSPORT_REQUEST_SUCCESS,
  payload: data,
})

export const createTransportRequestFail = (error) => ({
  type: actionTypes.CREATE_TRANSPORT_REQUEST_FAIL,
  payload: error,
})

export const clearCreateTransportRequestState = () => ({
  type: actionTypes.CLEAR_CREATE_TRANSPORT_REQUEST_STATE,
})

// Get All Transport Requests
export const getAllTransportRequests = (params) => ({
  type: actionTypes.GET_ALL_TRANSPORT_REQUESTS,
  payload: params,
})

export const getAllTransportRequestsSuccess = (data) => ({
  type: actionTypes.GET_ALL_TRANSPORT_REQUESTS_SUCCESS,
  payload: data,
})

export const getAllTransportRequestsFail = (error) => ({
  type: actionTypes.GET_ALL_TRANSPORT_REQUESTS_FAIL,
  payload: error,
})

export const clearGetAllTransportRequestsState = () => ({
  type: actionTypes.CLEAR_GET_ALL_TRANSPORT_REQUESTS_STATE,
})

// Get Transport Request By ID
export const getTransportRequestById = (id) => ({
  type: actionTypes.GET_TRANSPORT_REQUEST_BY_ID,
  payload: id,
})

export const getTransportRequestByIdSuccess = (data) => ({
  type: actionTypes.GET_TRANSPORT_REQUEST_BY_ID_SUCCESS,
  payload: data,
})

export const getTransportRequestByIdFail = (error) => ({
  type: actionTypes.GET_TRANSPORT_REQUEST_BY_ID_FAIL,
  payload: error,
})

// Update Transport Request
export const updateTransportRequest = (id, data) => ({
  type: actionTypes.UPDATE_TRANSPORT_REQUEST,
  payload: { id, data },
})

export const updateTransportRequestSuccess = (data) => ({
  type: actionTypes.UPDATE_TRANSPORT_REQUEST_SUCCESS,
  payload: data,
})

export const updateTransportRequestFail = (error) => ({
  type: actionTypes.UPDATE_TRANSPORT_REQUEST_FAIL,
  payload: error,
})

export const clearUpdateTransportRequestState = () => ({
  type: actionTypes.CLEAR_UPDATE_TRANSPORT_REQUEST_STATE,
})

// Send Request to Transporters
export const sendRequestToTransporters = (id, data) => ({
  type: actionTypes.SEND_REQUEST_TO_TRANSPORTERS,
  payload: { id, data },
})

export const sendRequestToTransportersSuccess = (data) => ({
  type: actionTypes.SEND_REQUEST_TO_TRANSPORTERS_SUCCESS,
  payload: data,
})

export const sendRequestToTransportersFail = (error) => ({
  type: actionTypes.SEND_REQUEST_TO_TRANSPORTERS_FAIL,
  payload: error,
})

export const clearSendRequestState = () => ({
  type: actionTypes.CLEAR_SEND_REQUEST_STATE,
})

// Get Request Proposals
export const getRequestProposals = (id) => ({
  type: actionTypes.GET_REQUEST_PROPOSALS,
  payload: id,
})

export const getRequestProposalsSuccess = (data) => ({
  type: actionTypes.GET_REQUEST_PROPOSALS_SUCCESS,
  payload: data,
})

export const getRequestProposalsFail = (error) => ({
  type: actionTypes.GET_REQUEST_PROPOSALS_FAIL,
  payload: error,
})

// Accept Proposal
export const acceptProposal = (requestId, proposalId, data) => ({
  type: actionTypes.ACCEPT_PROPOSAL,
  payload: { requestId, proposalId, data },
})

export const acceptProposalSuccess = (data) => ({
  type: actionTypes.ACCEPT_PROPOSAL_SUCCESS,
  payload: data,
})

export const acceptProposalFail = (error) => ({
  type: actionTypes.ACCEPT_PROPOSAL_FAIL,
  payload: error,
})

export const clearAcceptProposalState = () => ({
  type: actionTypes.CLEAR_ACCEPT_PROPOSAL_STATE,
})

// Reject Proposal
export const rejectProposal = (requestId, proposalId, data) => ({
  type: actionTypes.REJECT_PROPOSAL,
  payload: { requestId, proposalId, data },
})

export const rejectProposalSuccess = (data) => ({
  type: actionTypes.REJECT_PROPOSAL_SUCCESS,
  payload: data,
})

export const rejectProposalFail = (error) => ({
  type: actionTypes.REJECT_PROPOSAL_FAIL,
  payload: error,
})

export const clearRejectProposalState = () => ({
  type: actionTypes.CLEAR_REJECT_PROPOSAL_STATE,
})

// Counter Proposal
export const counterProposal = (requestId, proposalId, data) => ({
  type: actionTypes.COUNTER_PROPOSAL,
  payload: { requestId, proposalId, data },
})

export const counterProposalSuccess = (data) => ({
  type: actionTypes.COUNTER_PROPOSAL_SUCCESS,
  payload: data,
})

export const counterProposalFail = (error) => ({
  type: actionTypes.COUNTER_PROPOSAL_FAIL,
  payload: error,
})

export const clearCounterProposalState = () => ({
  type: actionTypes.CLEAR_COUNTER_PROPOSAL_STATE,
})

// Get Truck Nominations
export const getTruckNominations = (id) => ({
  type: actionTypes.GET_TRUCK_NOMINATIONS,
  payload: id,
})

export const getTruckNominationsSuccess = (data) => ({
  type: actionTypes.GET_TRUCK_NOMINATIONS_SUCCESS,
  payload: data,
})

export const getTruckNominationsFail = (error) => ({
  type: actionTypes.GET_TRUCK_NOMINATIONS_FAIL,
  payload: error,
})

// Get Truck Nomination (single)
export const getTruckNomination = (id) => ({
  type: actionTypes.GET_TRUCK_NOMINATION,
  payload: id,
})

export const getTruckNominationSuccess = (data) => ({
  type: actionTypes.GET_TRUCK_NOMINATION_SUCCESS,
  payload: data,
})

export const getTruckNominationFail = (error) => ({
  type: actionTypes.GET_TRUCK_NOMINATION_FAIL,
  payload: error,
})

// Cancel Request
export const cancelTransportRequest = (id) => ({
  type: actionTypes.CANCEL_TRANSPORT_REQUEST,
  payload: id,
})

export const cancelTransportRequestSuccess = (data) => ({
  type: actionTypes.CANCEL_TRANSPORT_REQUEST_SUCCESS,
  payload: data,
})

export const cancelTransportRequestFail = (error) => ({
  type: actionTypes.CANCEL_TRANSPORT_REQUEST_FAIL,
  payload: error,
})

export const clearCancelRequestState = () => ({
  type: actionTypes.CLEAR_CANCEL_REQUEST_STATE,
})

// Get Transport Requests By Contract
export const getTransportRequestsByContract = (contractId) => ({
  type: actionTypes.GET_TRANSPORT_REQUESTS_BY_CONTRACT,
  payload: contractId,
})

export const getTransportRequestsByContractSuccess = (data) => ({
  type: actionTypes.GET_TRANSPORT_REQUESTS_BY_CONTRACT_SUCCESS,
  payload: data,
})

export const getTransportRequestsByContractFail = (error) => ({
  type: actionTypes.GET_TRANSPORT_REQUESTS_BY_CONTRACT_FAIL,
  payload: error,
})

// Clear all states
export const clearTransportRequestState = () => ({
  type: actionTypes.CLEAR_TRANSPORT_REQUEST_STATE,
})
