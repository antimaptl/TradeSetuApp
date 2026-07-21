import {
  ADD_COMPANY_USER,
  ADD_COMPANY_USER_SUCCESSFUL,
  ADD_COMPANY_USER_FAILED,
  CLEAR_USER_STATE,
} from "./actionTypes"

export const addCompanyUser = user => {
  return {
    type: ADD_COMPANY_USER,
    payload: { user },
  }
}

export const addCompanyUserSuccessful = user => {
  return {
    type: ADD_COMPANY_USER_SUCCESSFUL,
    payload: user,
  }
}

export const addCompanyUserFailed = user => {
  return {
    type: ADD_COMPANY_USER_FAILED,
    payload: user,
  }
}

export const clearUserState = () => {
  return {
    type: CLEAR_USER_STATE,
  }
}
