import {
  GET_DASHBOARD_STATS,
  GET_DASHBOARD_STATS_SUCCESS,
  GET_DASHBOARD_STATS_FAIL,
  GET_CONTRACT_STATS,
  GET_CONTRACT_STATS_SUCCESS,
  GET_CONTRACT_STATS_FAIL,
  GET_PARTY_STATS,
  GET_PARTY_STATS_SUCCESS,
  GET_PARTY_STATS_FAIL,
  CLEAR_DASHBOARD_STATE,
} from "./actionTypes"

const initialState = {
  dashboardStats: null,
  contractStats: null,
  partyStats: null,
  loading: false,
  contractLoading: false,
  partyLoading: false,
  error: null,
  success: false,
}

const Dashboard = (state = initialState, action) => {
  switch (action.type) {
    case GET_DASHBOARD_STATS:
      return {
        ...state,
        loading: true,
        error: null,
      }

    case GET_DASHBOARD_STATS_SUCCESS:
      return {
        ...state,
        dashboardStats: action.payload,
        loading: false,
        success: true,
        error: null,
      }

    case GET_DASHBOARD_STATS_FAIL:
      return {
        ...state,
        error: action.payload,
        loading: false,
        success: false,
      }

    case GET_CONTRACT_STATS:
      return {
        ...state,
        contractLoading: true,
        error: null,
      }

    case GET_CONTRACT_STATS_SUCCESS:
      return {
        ...state,
        contractStats: action.payload,
        contractLoading: false,
        error: null,
      }

    case GET_CONTRACT_STATS_FAIL:
      return {
        ...state,
        error: action.payload,
        contractLoading: false,
      }

    case GET_PARTY_STATS:
      return {
        ...state,
        partyLoading: true,
        error: null,
      }

    case GET_PARTY_STATS_SUCCESS:
      return {
        ...state,
        partyStats: action.payload,
        partyLoading: false,
        error: null,
      }

    case GET_PARTY_STATS_FAIL:
      return {
        ...state,
        error: action.payload,
        partyLoading: false,
      }

    case CLEAR_DASHBOARD_STATE:
      return initialState

    default:
      return state
  }
}

export default Dashboard
