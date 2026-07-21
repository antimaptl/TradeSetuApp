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

const initialState = {
  users: [],
  loading: false,
  error: null,
}

const allUsers = (state = initialState, action) => {
  switch (action.type) {
    case GET_COMPANY_USERS:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case GET_COMPANY_USERS_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        users: action.payload,
        error: null,
      }
      break
    case GET_COMPANY_USERS_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break
    case UPDATE_COMPANY_USER:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case UPDATE_COMPANY_USER_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        users: state.users.map(user =>
          (user._id || user.id) === (action.payload._id || action.payload.id) ? action.payload : user
        ),
        error: null,
      }
      break
    case UPDATE_COMPANY_USER_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break
    case DELETE_COMPANY_USER:
      state = {
        ...state,
        loading: true,
        error: null,
      }
      break
    case DELETE_COMPANY_USER_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        users: state.users.filter(user => (user._id || user.id) !== action.payload),
        error: null,
      }
      break
    case DELETE_COMPANY_USER_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break
    default:
      state = { ...state }
      break
  }
  return state
}

export default allUsers
