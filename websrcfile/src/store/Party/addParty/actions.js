import {
  GET_PARTY_SEARCH,
  GET_PARTY_SEARCH_SUCCESSFUL,
  GET_PARTY_SEARCH_FAILED,
  ADD_PARTY,
  ADD_PARTY_SUCCESSFUL,
  ADD_PARTY_FAILED,
  CLEAR_PARTY_STATE,
} from "./actionTypes"

// Search Parties
export const getPartySearch = query => ({
  type: GET_PARTY_SEARCH,
  payload: { query },
})

export const getPartySearchSuccessful = results => ({
  type: GET_PARTY_SEARCH_SUCCESSFUL,
  payload: results,
})

export const getPartySearchFailed = error => ({
  type: GET_PARTY_SEARCH_FAILED,
  payload: error,
})

// Add Party
export const addParty = party => ({
  type: ADD_PARTY,
  payload: { party },
})

export const addPartySuccessful = party => ({
  type: ADD_PARTY_SUCCESSFUL,
  payload: party,
})

export const addPartyFailed = error => ({
  type: ADD_PARTY_FAILED,
  payload: error,
})

// Clear state
export const clearPartyState = () => ({
  type: CLEAR_PARTY_STATE,
})
