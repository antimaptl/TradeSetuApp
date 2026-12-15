import {
  DELETE_UPLOAD_FILE,
  DELETE_UPLOAD_FILE_SUCCESSFUL,
  DELETE_UPLOAD_FILE_FAILED,
  CLEAR_DELETE_UPLOAD_FILE_STATE,
} from "./actionTypes"

const initialState = {
  loading: false,
  success: false,
  error: null,
}

const UploadDeleteFile = (state = initialState, action) => {
  switch (action.type) {
    case DELETE_UPLOAD_FILE:
      state = {
        ...state,
        loading: true,
        success: false,
        error: null,
      }
      break
    case DELETE_UPLOAD_FILE_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        success: true,
        error: null,
      }
      break
    case DELETE_UPLOAD_FILE_FAILED:
      state = {
        ...state,
        loading: false,
        success: false,
        error: action.payload,
      }
      break
    case CLEAR_DELETE_UPLOAD_FILE_STATE:
      state = { ...initialState }
      break
    default:
      state = { ...state }
      break
  }
  return state
}

export default UploadDeleteFile
