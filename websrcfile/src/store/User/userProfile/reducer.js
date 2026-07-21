import {
  GET_USER_PROFILE,
  GET_USER_PROFILE_SUCCESSFUL,
  GET_USER_PROFILE_FAILED,
  UPDATE_USER_PROFILE,
  UPDATE_USER_PROFILE_SUCCESSFUL,
  UPDATE_USER_PROFILE_FAILED,
  CHANGE_PASSWORD,
  CHANGE_PASSWORD_SUCCESSFUL,
  CHANGE_PASSWORD_FAILED,
  CLEAR_USER_PROFILE_STATE,
} from "./actionTypes"

const initialState = {
  profile: null,
  loading: false,
  error: null,
  updateSuccess: false,
  updateLoading: false,
  passwordChangeSuccess: false,
  passwordChangeLoading: false,
  passwordChangeError: null,
}

const userProfile = (state = initialState, action) => {
  switch (action.type) {
    case GET_USER_PROFILE:
      return {
        ...state,
        loading: true,
        error: null,
      }

    case GET_USER_PROFILE_SUCCESSFUL:
      return {
        ...state,
        loading: false,
        profile: action.payload,
        error: null,
      }

    case GET_USER_PROFILE_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
      }

    case UPDATE_USER_PROFILE:
      return {
        ...state,
        updateLoading: true,
        updateSuccess: false,
        error: null,
      }

    case UPDATE_USER_PROFILE_SUCCESSFUL:
      return {
        ...state,
        updateLoading: false,
        updateSuccess: true,
        profile: action.payload,
        error: null,
      }

    case UPDATE_USER_PROFILE_FAILED:
      return {
        ...state,
        updateLoading: false,
        updateSuccess: false,
        error: action.payload,
      }

    case CHANGE_PASSWORD:
      return {
        ...state,
        passwordChangeLoading: true,
        passwordChangeSuccess: false,
        passwordChangeError: null,
      }

    case CHANGE_PASSWORD_SUCCESSFUL:
      return {
        ...state,
        passwordChangeLoading: false,
        passwordChangeSuccess: true,
        passwordChangeError: null,
      }

    case CHANGE_PASSWORD_FAILED:
      return {
        ...state,
        passwordChangeLoading: false,
        passwordChangeSuccess: false,
        passwordChangeError: action.payload,
      }

    case CLEAR_USER_PROFILE_STATE:
      return {
        ...state,
        updateSuccess: false,
        passwordChangeSuccess: false,
        passwordChangeError: null,
        error: null,
      }

    default:
      return state
  }
}

export default userProfile
