import {
  GET_UPLOAD_DOWNLOAD_URL,
  GET_UPLOAD_DOWNLOAD_URL_SUCCESSFUL,
  GET_UPLOAD_DOWNLOAD_URL_FAILED,
  CLEAR_UPLOAD_DOWNLOAD_URL_STATE,
} from "./actionTypes"

const initialState = {
  downloadUrl: null,
  originalName: null,
  mimeType: null,
  fileSize: null,
  expiresIn: null,
  loading: false,
  error: null,
}

const UploadDownloadUrl = (state = initialState, action) => {
  switch (action.type) {
    case GET_UPLOAD_DOWNLOAD_URL:
      state = {
        ...state,
        loading: true,
        error: null,
        downloadUrl: null,
      }
      break
    case GET_UPLOAD_DOWNLOAD_URL_SUCCESSFUL:
      state = {
        ...state,
        loading: false,
        downloadUrl: action.payload.download_url,
        originalName: action.payload.original_name,
        mimeType: action.payload.mime_type,
        fileSize: action.payload.file_size,
        expiresIn: action.payload.expires_in_seconds,
        error: null,
      }
      break
    case GET_UPLOAD_DOWNLOAD_URL_FAILED:
      state = {
        ...state,
        loading: false,
        error: action.payload,
      }
      break
    case CLEAR_UPLOAD_DOWNLOAD_URL_STATE:
      state = { ...initialState }
      break
    default:
      state = { ...state }
      break
  }
  return state
}

export default UploadDownloadUrl
