import {
  REQUEST_UPLOAD_PRESIGN,
  REQUEST_UPLOAD_PRESIGN_SUCCESSFUL,
  REQUEST_UPLOAD_PRESIGN_FAILED,
  CLEAR_UPLOAD_PRESIGN_STATE,
} from "./actionTypes"

const initialState = {
  uploadUrl: null,
  objectKey: null,
  expiresIn: null,
  loading: false,
  error: null,
}

const UploadPresign = (state = initialState, action) => {
  switch (action.type) {
    case REQUEST_UPLOAD_PRESIGN:
      state = {
        ...state,
        loading: true,
        error: null,
        uploadUrl: null,
        objectKey: null,
      }
      break
    case REQUEST_UPLOAD_PRESIGN_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        uploadUrl: action.payload.upload_url,
        objectKey: action.payload.object_key,
        expiresIn: action.payload.expires_in_seconds,
        error: null,
      }
      break
    case REQUEST_UPLOAD_PRESIGN_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break
    case CLEAR_UPLOAD_PRESIGN_STATE:
      state = { ...initialState }
      break
    default:
      state = { ...state }
      break
  }
  return state
}

export default UploadPresign
