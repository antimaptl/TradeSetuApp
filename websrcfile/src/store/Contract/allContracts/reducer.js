import {
  GET_ALL_CONTRACTS,
  GET_ALL_CONTRACTS_SUCCESSFUL,
  GET_ALL_CONTRACTS_FAILED,
  CLEAR_ALL_CONTRACTS_STATE,
} from "./actionTypes"

const INIT_STATE = {
  contracts: [],
  loading: false,
  error: null,
}

const AllContracts = (state = INIT_STATE, action) => {
  switch (action.type) {
    case GET_ALL_CONTRACTS:
      return {
        ...state,
        loading: true,
        error: null,
      }

    case GET_ALL_CONTRACTS_SUCCESSFUL:
      return {
        ...state,
        contracts: action.payload,
        loading: false,
        error: null,
      }

    case GET_ALL_CONTRACTS_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
      }

    case CLEAR_ALL_CONTRACTS_STATE:
      return INIT_STATE

    default:
      return state
  }
}

export default AllContracts
