import { call, put, takeEvery } from "redux-saga/effects"
import {
  GET_DASHBOARD_STATS,
  GET_CONTRACT_STATS,
  GET_PARTY_STATS,
} from "./actionTypes"
import {
  getDashboardStatsSuccess,
  getDashboardStatsFail,
  getContractStatsSuccess,
  getContractStatsFail,
  getPartyStatsSuccess,
  getPartyStatsFail,
} from "./actions"
import {
  getJwtDashboardStats,
  getJwtContractStats,
  getJwtPartyStats,
} from "helpers/fakebackend_helper"

function* getDashboardStatsSaga() {
  try {
    const response = yield call(getJwtDashboardStats)
    yield put(getDashboardStatsSuccess(response))
  } catch (error) {
    let errorMessage = "Failed to fetch dashboard statistics"
    
    if (error.response) {
      // Server responded with error
      const status = error.response.status
      if (status === 500) {
        errorMessage = "Server error (500): The database may be empty or not properly configured. Please check your database and try again."
      } else if (status === 404) {
        errorMessage = "Dashboard endpoint not found. Please contact support."
      } else if (status === 401 || status === 403) {
        errorMessage = "Authentication error. Please log in again."
      } else {
        errorMessage = error.response.data?.message || `Server error (${status}): ${error.message}`
      }
    } else if (error.request) {
      // Request made but no response
      errorMessage = "Network Error: Unable to reach the server. Please check if the API server is running and your network connection."
    } else {
      // Other errors
      errorMessage = error.message || "An unexpected error occurred"
    }
    
    yield put(getDashboardStatsFail(errorMessage))
  }
}

function* getContractStatsSaga() {
  try {
    const response = yield call(getJwtContractStats)
    yield put(getContractStatsSuccess(response))
  } catch (error) {
    let errorMessage = "Failed to fetch contract statistics"
    
    if (error.response) {
      const status = error.response.status
      if (status === 500) {
        errorMessage = "Server error (500): Unable to retrieve contract data. The database may be empty or misconfigured."
      } else if (status === 404) {
        errorMessage = "Contract statistics endpoint not found."
      } else {
        errorMessage = error.response.data?.message || `Server error (${status}): ${error.message}`
      }
    } else if (error.request) {
      errorMessage = "Network Error: Unable to connect to the server."
    } else {
      errorMessage = error.message || "An unexpected error occurred"
    }
    
    yield put(getContractStatsFail(errorMessage))
  }
}

function* getPartyStatsSaga() {
  try {
    const response = yield call(getJwtPartyStats)
    yield put(getPartyStatsSuccess(response))
  } catch (error) {
    let errorMessage = "Failed to fetch party statistics"
    
    if (error.response) {
      const status = error.response.status
      if (status === 500) {
        errorMessage = "Server error (500): Unable to retrieve party data. The database may be empty or misconfigured."
      } else if (status === 404) {
        errorMessage = "Party statistics endpoint not found."
      } else {
        errorMessage = error.response.data?.message || `Server error (${status}): ${error.message}`
      }
    } else if (error.request) {
      errorMessage = "Network Error: Unable to connect to the server."
    } else {
      errorMessage = error.message || "An unexpected error occurred"
    }
    
    yield put(getPartyStatsFail(errorMessage))
  }
}

function* dashboardSagaWatcher() {
  yield takeEvery(GET_DASHBOARD_STATS, getDashboardStatsSaga)
  yield takeEvery(GET_CONTRACT_STATS, getContractStatsSaga)
  yield takeEvery(GET_PARTY_STATS, getPartyStatsSaga)
}

export default dashboardSagaWatcher
