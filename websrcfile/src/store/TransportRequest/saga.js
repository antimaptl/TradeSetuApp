import { call, put, takeEvery } from "redux-saga/effects"
import * as actionTypes from "./actionTypes"
import * as actions from "./actions"
import {
  createTransportRequestAPI,
  getAllTransportRequestsAPI,
  getTransportRequestByIdAPI,
  updateTransportRequestAPI,
  sendRequestToTransportersAPI,
  getRequestProposalsAPI,
  acceptProposalAPI,
  rejectProposalAPI,
  counterProposalAPI,
  getTruckNominationsAPI,
  getTruckNominationAPI,
  cancelTransportRequestAPI,
  getTransportRequestByContractIdAPI,
} from "helpers/fakebackend_helper"

const normalizeNominationResponse = response => {
  const firstLevel = response?.data || response
  const secondLevel = firstLevel?.data || firstLevel
  return secondLevel || null
}

// Create Transport Request Saga
function* createTransportRequest({ payload }) {
  try {
    console.log("🚀 Saga: Creating transport request with payload:", payload)
    const response = yield call(createTransportRequestAPI, payload)
    console.log("✅ Saga: Transport request created successfully:", response)
    
    const data = response.data || response
    yield put(actions.createTransportRequestSuccess(data))
  } catch (error) {
    console.error("❌ Saga: Error creating transport request:", error)
    const errorMessage = error.response?.data?.message || error.message || "Failed to create transport request"
    yield put(actions.createTransportRequestFail(errorMessage))
  }
}

// Get All Transport Requests Saga
function* getAllTransportRequests({ payload }) {
  try {
    console.log("🚀 Saga: Fetching all transport requests with params:", payload)
    const response = yield call(getAllTransportRequestsAPI, payload)
    console.log("✅ Saga: Transport requests fetched successfully:", response)
    
    const data = response.data || response
    yield put(actions.getAllTransportRequestsSuccess(data))
  } catch (error) {
    console.error("❌ Saga: Error fetching transport requests:", error)
    const errorMessage = error.response?.data?.message || error.message || "Failed to fetch transport requests"
    yield put(actions.getAllTransportRequestsFail(errorMessage))
  }
}

// Get Transport Request By ID Saga
function* getTransportRequestById({ payload }) {
  try {
    console.log("🚀 Saga: Fetching transport request by ID:", payload)
    const response = yield call(getTransportRequestByIdAPI, payload)
    console.log("✅ Saga: Transport request fetched successfully:", response)
    
    const data = response.data || response
    yield put(actions.getTransportRequestByIdSuccess(data))
  } catch (error) {
    console.error("❌ Saga: Error fetching transport request:", error)
    const errorMessage = error.response?.data?.message || error.message || "Failed to fetch transport request"
    yield put(actions.getTransportRequestByIdFail(errorMessage))
  }
}

// Update Transport Request Saga
function* updateTransportRequest({ payload }) {
  try {
    console.log("🚀 Saga: Updating transport request:", payload)
    const { id, data } = payload
    const response = yield call(updateTransportRequestAPI, id, data)
    console.log("✅ Saga: Transport request updated successfully:", response)
    
    const responseData = response.data || response
    yield put(actions.updateTransportRequestSuccess(responseData))
  } catch (error) {
    console.error("❌ Saga: Error updating transport request:", error)
    const errorMessage = error.response?.data?.message || error.message || "Failed to update transport request"
    yield put(actions.updateTransportRequestFail(errorMessage))
  }
}

// Send Request to Transporters Saga
function* sendRequestToTransporters({ payload }) {
  try {
    console.log("🚀 Saga: Sending request to transporters:", payload)
    const { id, data } = payload
    const response = yield call(sendRequestToTransportersAPI, id, data)
    console.log("✅ Saga: Request sent to transporters successfully:", response)
    
    const responseData = response.data || response
    yield put(actions.sendRequestToTransportersSuccess(responseData))
  } catch (error) {
    console.error("❌ Saga: Error sending request to transporters:", error)
    const errorMessage = error.response?.data?.message || error.message || "Failed to send request to transporters"
    yield put(actions.sendRequestToTransportersFail(errorMessage))
  }
}

// Get Request Proposals Saga
function* getRequestProposals({ payload }) {
  try {
    console.log("🚀 Saga: Fetching proposals for request:", payload)
    const response = yield call(getRequestProposalsAPI, payload)
    console.log("✅ Saga: Proposals fetched successfully:", response)
    
    const data = response.data || response
    yield put(actions.getRequestProposalsSuccess(data))
  } catch (error) {
    console.error("❌ Saga: Error fetching proposals:", error)
    const errorMessage = error.response?.data?.message || error.message || "Failed to fetch proposals"
    yield put(actions.getRequestProposalsFail(errorMessage))
  }
}

// Accept Proposal Saga
function* acceptProposal({ payload }) {
  try {
    console.log("🚀 Saga: Accepting proposal:", payload)
    const { requestId, proposalId, data } = payload
    const response = yield call(acceptProposalAPI, requestId, proposalId, data)
    console.log("✅ Saga: Proposal accepted successfully:", response)
    
    const responseData = response.data || response
    yield put(actions.acceptProposalSuccess(responseData))
  } catch (error) {
    console.error("❌ Saga: Error accepting proposal:", error)
    const errorMessage = error.response?.data?.message || error.message || "Failed to accept proposal"
    yield put(actions.acceptProposalFail(errorMessage))
  }
}

// Reject Proposal Saga
function* rejectProposal({ payload }) {
  try {
    console.log("🚀 Saga: Rejecting proposal:", payload)
    const { requestId, proposalId, data } = payload
    const response = yield call(rejectProposalAPI, requestId, proposalId, data)
    console.log("✅ Saga: Proposal rejected successfully:", response)
    
    const responseData = response.data || response
    yield put(actions.rejectProposalSuccess(responseData))
  } catch (error) {
    console.error("❌ Saga: Error rejecting proposal:", error)
    const errorMessage = error.response?.data?.message || error.message || "Failed to reject proposal"
    yield put(actions.rejectProposalFail(errorMessage))
  }
}

// Counter Proposal Saga
function* counterProposal({ payload }) {
  try {
    console.log("🚀 Saga: Sending counter proposal:", payload)
    const { requestId, proposalId, data } = payload
    const response = yield call(counterProposalAPI, requestId, proposalId, data)
    console.log("✅ Saga: Counter proposal sent successfully:", response)
    
    const responseData = response.data || response
    yield put(actions.counterProposalSuccess(responseData))
  } catch (error) {
    console.error("❌ Saga: Error sending counter proposal:", error)
    const errorMessage = error.response?.data?.message || error.message || "Failed to send counter proposal"
    yield put(actions.counterProposalFail(errorMessage))
  }
}

// Get Truck Nominations Saga (used by TruckNominationDetails page)
// Same API endpoint and response shape as getTruckNomination
function* getTruckNominations({ payload }) {
  try {
    const response = yield call(getTruckNominationsAPI, payload)
    const nomination = normalizeNominationResponse(response)
    yield put(actions.getTruckNominationsSuccess({ nomination }))
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || "Failed to fetch truck nominations"
    yield put(actions.getTruckNominationsFail(errorMessage))
  }
}

// Get Truck Nomination (single) Saga
// API returns: { success, message, data: { success, data: { id, truck_number, ... } } }
// getTruckNominationAPI already calls .then(r => r.data), so we receive the outer data object.
// We need to unwrap one more level: response.data to get the actual nomination object.
function* getTruckNomination({ payload }) {
  try {
    const response = yield call(getTruckNominationAPI, payload)
    const nomination = normalizeNominationResponse(response)
    yield put(actions.getTruckNominationSuccess(nomination))
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || "Failed to fetch truck nomination"
    yield put(actions.getTruckNominationFail(errorMessage))
  }
}

// Cancel Transport Request Saga
function* cancelTransportRequest({ payload }) {
  try {
    console.log("🚀 Saga: Cancelling transport request:", payload)
    const response = yield call(cancelTransportRequestAPI, payload)
    console.log("✅ Saga: Transport request cancelled successfully:", response)
    
    const data = response.data || response
    yield put(actions.cancelTransportRequestSuccess(data))
  } catch (error) {
    console.error("❌ Saga: Error cancelling transport request:", error)
    const errorMessage = error.response?.data?.message || error.message || "Failed to cancel transport request"
    yield put(actions.cancelTransportRequestFail(errorMessage))
  }
}

// Get Transport Requests By Contract Saga
function* getTransportRequestsByContractSaga({ payload: contractId }) {
  try {
    const response = yield call(getTransportRequestByContractIdAPI, contractId)
    // API returns: { exists, request: { id, ... }, truck_nomination: { ... } }
    let requests = []
    const truck_nomination = response?.truck_nomination || null

    if (Array.isArray(response)) {
      requests = response
    } else if (Array.isArray(response?.requests)) {
      requests = response.requests
    } else if (Array.isArray(response?.data)) {
      requests = response.data
    } else if (response?.request?.id) {
      // Fetch full request details to get transporter counts, proposals count etc.
      try {
        const fullResponse = yield call(getTransportRequestByIdAPI, response.request.id)
        const fullData = fullResponse.data || fullResponse
        // fullData may be { request: {...}, transporters: [...] } or the request object directly
        const fullRequest = fullData?.request || fullData
        const merged = { ...response.request, ...fullRequest }
        // Ensure count fields are computed from arrays as fallback
        merged.transporters_invited = merged.transporters_invited ?? (merged.transporters?.length || 0)
        merged.proposals_received = merged.proposals_received ?? (merged.proposals?.length || 0)
        console.log("✅ Contract transport request full data:", { fullData, fullRequest, merged })
        requests = [merged]
      } catch (e) {
        console.warn("⚠️ Could not fetch full request details, using minimal data:", e)
        requests = [response.request]
      }
    }

    yield put(actions.getTransportRequestsByContractSuccess({
      requests,
      truck_nomination,
    }))
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || "Failed to fetch transport requests"
    yield put(actions.getTransportRequestsByContractFail(errorMessage))
  }
}

// Watcher Saga
function* TransportRequestSaga() {
  yield takeEvery(actionTypes.CREATE_TRANSPORT_REQUEST, createTransportRequest)
  yield takeEvery(actionTypes.GET_ALL_TRANSPORT_REQUESTS, getAllTransportRequests)
  yield takeEvery(actionTypes.GET_TRANSPORT_REQUEST_BY_ID, getTransportRequestById)
  yield takeEvery(actionTypes.UPDATE_TRANSPORT_REQUEST, updateTransportRequest)
  yield takeEvery(actionTypes.SEND_REQUEST_TO_TRANSPORTERS, sendRequestToTransporters)
  yield takeEvery(actionTypes.GET_REQUEST_PROPOSALS, getRequestProposals)
  yield takeEvery(actionTypes.ACCEPT_PROPOSAL, acceptProposal)
  yield takeEvery(actionTypes.REJECT_PROPOSAL, rejectProposal)
  yield takeEvery(actionTypes.COUNTER_PROPOSAL, counterProposal)
  yield takeEvery(actionTypes.GET_TRUCK_NOMINATIONS, getTruckNominations)
  yield takeEvery(actionTypes.GET_TRUCK_NOMINATION, getTruckNomination)
  yield takeEvery(actionTypes.CANCEL_TRANSPORT_REQUEST, cancelTransportRequest)
  yield takeEvery(actionTypes.GET_TRANSPORT_REQUESTS_BY_CONTRACT, getTransportRequestsByContractSaga)
}

export default TransportRequestSaga
