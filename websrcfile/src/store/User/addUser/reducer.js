import {
  ADD_COMPANY_USER,
  ADD_COMPANY_USER_SUCCESSFUL,
  ADD_COMPANY_USER_FAILED,
  CLEAR_USER_STATE
} from "./actionTypes"

const initialState = {
  addCompanyUserError: null,
  message: null,
  loading: false,
  user: null,
  success: false
}

const companyUser = (state = initialState, action) => {
  switch (action.type) {
    case ADD_COMPANY_USER:
      state = {
        ...state,
        loading: true,
        success: false,
        addCompanyUserError: null,
      }
      break
    case ADD_COMPANY_USER_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        user: action.payload,
        success: true,
        addCompanyUserError: null,
      }
      break
    case ADD_COMPANY_USER_FAILED:
      state = {
        ...state,
        user: null,
        loading: false,
        success: false,
        addCompanyUserError: action.payload,
      }
      break
    case CLEAR_USER_STATE:
      state = initialState
      break
    default:
      state = { ...state }
      break
  }
  return state
}

export default companyUser
