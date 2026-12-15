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

// Get All Parties
export const getAllParties = (status = null) => ({
  type: GET_ALL_PARTIES,
  payload: { status },
})

export const getAllPartiesSuccessful = parties => ({
  type: GET_ALL_PARTIES_SUCCESSFUL,
  payload: parties,
})

export const getAllPartiesFailed = error => ({
  type: GET_ALL_PARTIES_FAILED,
  payload: error,
})

// Update Party
export const updateParty = party => ({
  type: UPDATE_PARTY,
  payload: { party },
})

export const updatePartySuccessful = party => ({
  type: UPDATE_PARTY_SUCCESSFUL,
  payload: party,
})

export const updatePartyFailed = error => ({
  type: UPDATE_PARTY_FAILED,
  payload: error,
})

// Delete Party
export const deleteParty = ({ partyId }) => ({
  type: DELETE_PARTY,
  payload: { partyId },
})

export const deletePartySuccessful = partyId => ({
  type: DELETE_PARTY_SUCCESSFUL,
  payload: partyId,
})

export const deletePartyFailed = error => ({
  type: DELETE_PARTY_FAILED,
  payload: error,
})

// Update Party Status
export const updatePartyStatus = ({ partyId, status }) => ({
  type: UPDATE_PARTY_STATUS,
  payload: { partyId, status },
})

export const updatePartyStatusSuccessful = party => ({
  type: UPDATE_PARTY_STATUS_SUCCESSFUL,
  payload: party,
})

export const updatePartyStatusFailed = error => ({
  type: UPDATE_PARTY_STATUS_FAILED,
  payload: error,
})

// Approve Party
export const approveParty = ({ partyId }) => ({
  type: APPROVE_PARTY,
  payload: { partyId },
})

export const approvePartySuccessful = party => ({
  type: APPROVE_PARTY_SUCCESSFUL,
  payload: party,
})

export const approvePartyFailed = error => ({
  type: APPROVE_PARTY_FAILED,
  payload: error,
})

// Deny Party
export const denyParty = ({ partyId }) => ({
  type: DENY_PARTY,
  payload: { partyId },
})

export const denyPartySuccessful = party => ({
  type: DENY_PARTY_SUCCESSFUL,
  payload: party,
})

export const denyPartyFailed = error => ({
  type: DENY_PARTY_FAILED,
  payload: error,
})

// Inactive Party
export const inactiveParty = ({ partyId }) => ({
  type: INACTIVE_PARTY,
  payload: { partyId },
})

export const inactivePartySuccessful = party => ({
  type: INACTIVE_PARTY_SUCCESSFUL,
  payload: party,
})

export const inactivePartyFailed = error => ({
  type: INACTIVE_PARTY_FAILED,
  payload: error,
})

// Reactivate Party
export const reactivateParty = ({ partyId }) => ({
  type: REACTIVATE_PARTY,
  payload: { partyId },
})

export const reactivatePartySuccessful = party => ({
  type: REACTIVATE_PARTY_SUCCESSFUL,
  payload: party,
})

export const reactivatePartyFailed = error => ({
  type: REACTIVATE_PARTY_FAILED,
  payload: error,
})
