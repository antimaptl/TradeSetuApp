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

// Get Dashboard Statistics
export const getDashboardStats = () => ({
  type: GET_DASHBOARD_STATS,
})

export const getDashboardStatsSuccess = (stats) => ({
  type: GET_DASHBOARD_STATS_SUCCESS,
  payload: stats,
})

export const getDashboardStatsFail = (error) => ({
  type: GET_DASHBOARD_STATS_FAIL,
  payload: error,
})

// Get Contract Statistics
export const getContractStats = () => ({
  type: GET_CONTRACT_STATS,
})

export const getContractStatsSuccess = (stats) => ({
  type: GET_CONTRACT_STATS_SUCCESS,
  payload: stats,
})

export const getContractStatsFail = (error) => ({
  type: GET_CONTRACT_STATS_FAIL,
  payload: error,
})

// Get Party Statistics
export const getPartyStats = () => ({
  type: GET_PARTY_STATS,
})

export const getPartyStatsSuccess = (stats) => ({
  type: GET_PARTY_STATS_SUCCESS,
  payload: stats,
})

export const getPartyStatsFail = (error) => ({
  type: GET_PARTY_STATS_FAIL,
  payload: error,
})

// Clear Dashboard State
export const clearDashboardState = () => ({
  type: CLEAR_DASHBOARD_STATE,
})
