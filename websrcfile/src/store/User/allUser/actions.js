import {
  GET_COMPANY_USERS,
  GET_COMPANY_USERS_SUCCESSFUL,
  GET_COMPANY_USERS_FAILED,
  UPDATE_COMPANY_USER,
  UPDATE_COMPANY_USER_SUCCESSFUL,
  UPDATE_COMPANY_USER_FAILED,
  DELETE_COMPANY_USER,
  DELETE_COMPANY_USER_SUCCESSFUL,
  DELETE_COMPANY_USER_FAILED,
} from "./actionTypes"

// Get Company Users
export const getCompanyUsers = () => {
  return {
    type: GET_COMPANY_USERS,
  }
}

export const getCompanyUsersSuccessful = users => {
  return {
    type: GET_COMPANY_USERS_SUCCESSFUL,
    payload: users,
  }
}

export const getCompanyUsersFailed = error => {
  return {
    type: GET_COMPANY_USERS_FAILED,
    payload: error,
  }
}

// Update Company User
export const updateCompanyUser = user => {
  return {
    type: UPDATE_COMPANY_USER,
    payload: { user },
  }
}

export const updateCompanyUserSuccessful = user => {
  return {
    type: UPDATE_COMPANY_USER_SUCCESSFUL,
    payload: user,
  }
}

export const updateCompanyUserFailed = error => {
  return {
    type: UPDATE_COMPANY_USER_FAILED,
    payload: error,
  }
}

// Delete Company User
export const deleteCompanyUser = userId => {
  return {
    type: DELETE_COMPANY_USER,
    payload: { userId },
  }
}

export const deleteCompanyUserSuccessful = userId => {
  return {
    type: DELETE_COMPANY_USER_SUCCESSFUL,
    payload: userId,
  }
}

export const deleteCompanyUserFailed = error => {
  return {
    type: DELETE_COMPANY_USER_FAILED,
    payload: error,
  }
}
