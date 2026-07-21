import * as actionTypes from "./actionTypes"

const initialState = {
  // Create Request
  createLoading: false,
  createError: null,
  createSuccess: false,
  createdRequest: null,

  // All Requests List
  requests: [],
  requestsLoading: false,
  requestsError: null,
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    pages: 0,
  },

  // Single Request Details
  selectedRequest: null,
  requestLoading: false,
  requestError: null,

  // Update Request
  updateLoading: false,
  updateSuccess: false,
  updateError: null,

  // Send Request
  sendLoading: false,
  sendSuccess: false,
  sendError: null,

  // Proposals
  proposals: [],
  proposalsLoading: false,
  proposalsError: null,

  // Accept Proposal
  acceptLoading: false,
  acceptSuccess: false,
  acceptError: null,

  // Reject Proposal
  rejectLoading: false,
  rejectSuccess: false,
  rejectError: null,

  // Counter Proposal
  counterLoading: false,
  counterSuccess: false,
  counterError: null,

  // Truck Nominations
  nomination: null,
  nominationLoading: false,
  nominationError: null,

  // Cancel Request
  cancelLoading: false,
  cancelSuccess: false,
  cancelError: null,

  // Transport Requests By Contract
  contractRequests: [],
  contractRequestsLoading: false,
  contractRequestsError: null,
}

const TransportRequestReducer = (state = initialState, action) => {
  switch (action.type) {
    // Create Transport Request
    case actionTypes.CREATE_TRANSPORT_REQUEST:
      return {
        ...state,
        createLoading: true,
        createError: null,
        createSuccess: false,
      }

    case actionTypes.CREATE_TRANSPORT_REQUEST_SUCCESS:
      return {
        ...state,
        createLoading: false,
        createSuccess: true,
        createdRequest: action.payload,
        createError: null,
      }

    case actionTypes.CREATE_TRANSPORT_REQUEST_FAIL:
      return {
        ...state,
        createLoading: false,
        createError: action.payload,
        createSuccess: false,
      }

    case actionTypes.CLEAR_CREATE_TRANSPORT_REQUEST_STATE:
      return {
        ...state,
        createLoading: false,
        createError: null,
        createSuccess: false,
        createdRequest: null,
      }

    // Get All Transport Requests
    case actionTypes.GET_ALL_TRANSPORT_REQUESTS:
      return {
        ...state,
        requestsLoading: true,
        requestsError: null,
      }

    case actionTypes.GET_ALL_TRANSPORT_REQUESTS_SUCCESS:
      return {
        ...state,
        requestsLoading: false,
        requests: action.payload.requests || [],
        pagination: action.payload.pagination || state.pagination,
        requestsError: null,
      }

    case actionTypes.GET_ALL_TRANSPORT_REQUESTS_FAIL:
      return {
        ...state,
        requestsLoading: false,
        requestsError: action.payload,
      }

    // Get Transport Request By ID
    case actionTypes.GET_TRANSPORT_REQUEST_BY_ID:
      return {
        ...state,
        requestLoading: true,
        requestError: null,
      }

    case actionTypes.GET_TRANSPORT_REQUEST_BY_ID_SUCCESS:
      return {
        ...state,
        requestLoading: false,
        selectedRequest: action.payload,
        requestError: null,
      }

    case actionTypes.GET_TRANSPORT_REQUEST_BY_ID_FAIL:
      return {
        ...state,
        requestLoading: false,
        requestError: action.payload,
      }

    // Update Transport Request
    case actionTypes.UPDATE_TRANSPORT_REQUEST:
      return {
        ...state,
        updateLoading: true,
        updateError: null,
        updateSuccess: false,
      }

    case actionTypes.UPDATE_TRANSPORT_REQUEST_SUCCESS:
      return {
        ...state,
        updateLoading: false,
        updateSuccess: true,
        updateError: null,
      }

    case actionTypes.UPDATE_TRANSPORT_REQUEST_FAIL:
      return {
        ...state,
        updateLoading: false,
        updateError: action.payload,
        updateSuccess: false,
      }

    case actionTypes.CLEAR_UPDATE_TRANSPORT_REQUEST_STATE:
      return {
        ...state,
        updateLoading: false,
        updateError: null,
        updateSuccess: false,
      }

    // Send Request to Transporters
    case actionTypes.SEND_REQUEST_TO_TRANSPORTERS:
      return {
        ...state,
        sendLoading: true,
        sendError: null,
        sendSuccess: false,
      }

    case actionTypes.SEND_REQUEST_TO_TRANSPORTERS_SUCCESS:
      return {
        ...state,
        sendLoading: false,
        sendSuccess: true,
        sendError: null,
      }

    case actionTypes.SEND_REQUEST_TO_TRANSPORTERS_FAIL:
      return {
        ...state,
        sendLoading: false,
        sendError: action.payload,
        sendSuccess: false,
      }

    case actionTypes.CLEAR_SEND_REQUEST_STATE:
      return {
        ...state,
        sendLoading: false,
        sendError: null,
        sendSuccess: false,
      }

    // Get Request Proposals
    case actionTypes.GET_REQUEST_PROPOSALS:
      return {
        ...state,
        proposalsLoading: true,
        proposalsError: null,
      }

    case actionTypes.GET_REQUEST_PROPOSALS_SUCCESS:
      return {
        ...state,
        proposalsLoading: false,
        proposals: action.payload.proposals || [],
        proposalsError: null,
      }

    case actionTypes.GET_REQUEST_PROPOSALS_FAIL:
      return {
        ...state,
        proposalsLoading: false,
        proposalsError: action.payload,
      }

    // Accept Proposal
    case actionTypes.ACCEPT_PROPOSAL:
      return {
        ...state,
        acceptLoading: true,
        acceptError: null,
        acceptSuccess: false,
      }

    case actionTypes.ACCEPT_PROPOSAL_SUCCESS:
      return {
        ...state,
        acceptLoading: false,
        acceptSuccess: true,
        acceptError: null,
      }

    case actionTypes.ACCEPT_PROPOSAL_FAIL:
      return {
        ...state,
        acceptLoading: false,
        acceptError: action.payload,
        acceptSuccess: false,
      }

    case actionTypes.CLEAR_ACCEPT_PROPOSAL_STATE:
      return {
        ...state,
        acceptLoading: false,
        acceptError: null,
        acceptSuccess: false,
      }

    // Reject Proposal
    case actionTypes.REJECT_PROPOSAL:
      return {
        ...state,
        rejectLoading: true,
        rejectError: null,
        rejectSuccess: false,
      }

    case actionTypes.REJECT_PROPOSAL_SUCCESS:
      return {
        ...state,
        rejectLoading: false,
        rejectSuccess: true,
        rejectError: null,
      }

    case actionTypes.REJECT_PROPOSAL_FAIL:
      return {
        ...state,
        rejectLoading: false,
        rejectError: action.payload,
        rejectSuccess: false,
      }

    case actionTypes.CLEAR_REJECT_PROPOSAL_STATE:
      return {
        ...state,
        rejectLoading: false,
        rejectError: null,
        rejectSuccess: false,
      }

    // Counter Proposal
    case actionTypes.COUNTER_PROPOSAL:
      return {
        ...state,
        counterLoading: true,
        counterError: null,
        counterSuccess: false,
      }

    case actionTypes.COUNTER_PROPOSAL_SUCCESS:
      return {
        ...state,
        counterLoading: false,
        counterSuccess: true,
        counterError: null,
      }

    case actionTypes.COUNTER_PROPOSAL_FAIL:
      return {
        ...state,
        counterLoading: false,
        counterError: action.payload,
        counterSuccess: false,
      }

    case actionTypes.CLEAR_COUNTER_PROPOSAL_STATE:
      return {
        ...state,
        counterLoading: false,
        counterError: null,
        counterSuccess: false,
      }

    // Get Truck Nominations
    case actionTypes.GET_TRUCK_NOMINATIONS:
      return {
        ...state,
        nominationLoading: true,
        nominationError: null,
      }

    case actionTypes.GET_TRUCK_NOMINATIONS_SUCCESS:
      return {
        ...state,
        nominationLoading: false,
        nomination: action.payload.nomination
          || action.payload.data
          || (action.payload && typeof action.payload === "object" && action.payload.truck_number ? action.payload : null),
        nominationError: null,
      }

    case actionTypes.GET_TRUCK_NOMINATIONS_FAIL:
      return {
        ...state,
        nominationLoading: false,
        nominationError: action.payload,
      }

    // Get Truck Nomination (single)
    case actionTypes.GET_TRUCK_NOMINATION:
      return {
        ...state,
        nominationLoading: true,
        nominationError: null,
        nomination: null,
      }

    case actionTypes.GET_TRUCK_NOMINATION_SUCCESS:
      return {
        ...state,
        nominationLoading: false,
        nomination: action.payload,
        nominationError: null,
      }

    case actionTypes.GET_TRUCK_NOMINATION_FAIL:
      return {
        ...state,
        nominationLoading: false,
        nominationError: action.payload,
      }

    // Cancel Request
    case actionTypes.CANCEL_TRANSPORT_REQUEST:
      return {
        ...state,
        cancelLoading: true,
        cancelError: null,
        cancelSuccess: false,
      }

    case actionTypes.CANCEL_TRANSPORT_REQUEST_SUCCESS:
      return {
        ...state,
        cancelLoading: false,
        cancelSuccess: true,
        cancelError: null,
      }

    case actionTypes.CANCEL_TRANSPORT_REQUEST_FAIL:
      return {
        ...state,
        cancelLoading: false,
        cancelError: action.payload,
        cancelSuccess: false,
      }

    case actionTypes.CLEAR_CANCEL_REQUEST_STATE:
      return {
        ...state,
        cancelLoading: false,
        cancelError: null,
        cancelSuccess: false,
      }

    // Get Transport Requests By Contract
    case actionTypes.GET_TRANSPORT_REQUESTS_BY_CONTRACT:
      return { ...state, contractRequestsLoading: true, contractRequestsError: null, contractRequests: [] }

    case actionTypes.GET_TRANSPORT_REQUESTS_BY_CONTRACT_SUCCESS: {
      const { requests = [], truck_nomination = null } = action.payload
      return {
        ...state,
        contractRequestsLoading: false,
        contractRequests: requests,
        // Pre-populate the nomination so it shows immediately when expanded
        nomination: truck_nomination || state.nomination,
      }
    }

    case actionTypes.GET_TRANSPORT_REQUESTS_BY_CONTRACT_FAIL:
      return { ...state, contractRequestsLoading: false, contractRequestsError: action.payload }

    // Clear all states
    case actionTypes.CLEAR_TRANSPORT_REQUEST_STATE:
      return initialState

    default:
      return state
  }
}

export default TransportRequestReducer
