import {
  GET_ALL_PARTIES,
  GET_ALL_PARTIES_SUCCESSFUL,
  GET_ALL_PARTIES_FAILED,
  UPDATE_PARTY,
  UPDATE_PARTY_SUCCESSFUL,
  UPDATE_PARTY_FAILED,
  DELETE_PARTY,
  DELETE_PARTY_SUCCESSFUL,
  DELETE_PARTY_FAILED,
  UPDATE_PARTY_STATUS,
  UPDATE_PARTY_STATUS_SUCCESSFUL,
  UPDATE_PARTY_STATUS_FAILED,
  APPROVE_PARTY,
  APPROVE_PARTY_SUCCESSFUL,
  APPROVE_PARTY_FAILED,
  DENY_PARTY,
  DENY_PARTY_SUCCESSFUL,
  DENY_PARTY_FAILED,
  INACTIVE_PARTY,
  INACTIVE_PARTY_SUCCESSFUL,
  INACTIVE_PARTY_FAILED,
  REACTIVATE_PARTY,
  REACTIVATE_PARTY_SUCCESSFUL,
  REACTIVATE_PARTY_FAILED,
} from "./actionTypes"

const initialState = {
  parties: [],
  loading: false,
  error: null,
}

const allParties = (state = initialState, action) => {
  switch (action.type) {
    case GET_ALL_PARTIES:
      return {
        ...state,
        loading: true,
        error: null,
      }
    case GET_ALL_PARTIES_SUCCESSFUL:
      return {
        ...state,
        loading: false,
        parties: action.payload,
        error: null,
      }
    case GET_ALL_PARTIES_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
      }
    case UPDATE_PARTY:
    case DELETE_PARTY:
    case UPDATE_PARTY_STATUS:
    case APPROVE_PARTY:
    case DENY_PARTY:
    case INACTIVE_PARTY:
    case REACTIVATE_PARTY:
      return {
        ...state,
        loading: true,
        error: null,
      }
    case UPDATE_PARTY_SUCCESSFUL:
    case UPDATE_PARTY_STATUS_SUCCESSFUL:
    case APPROVE_PARTY_SUCCESSFUL:
    case DENY_PARTY_SUCCESSFUL:
    case INACTIVE_PARTY_SUCCESSFUL:
    case REACTIVATE_PARTY_SUCCESSFUL:
      return {
        ...state,
        loading: false,
        parties: state.parties.map(party =>
          party.id === action.payload.id ? action.payload : party
        ),
        error: null,
      }
    case DELETE_PARTY_SUCCESSFUL:
      return {
        ...state,
        loading: false,
        parties: state.parties.filter(party => party.id !== action.payload),
        error: null,
      }
    case UPDATE_PARTY_FAILED:
    case DELETE_PARTY_FAILED:
    case UPDATE_PARTY_STATUS_FAILED:
    case APPROVE_PARTY_FAILED:
    case DENY_PARTY_FAILED:
    case INACTIVE_PARTY_FAILED:
    case REACTIVATE_PARTY_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
      }
    default:
      return state
  }
}

export default allParties
