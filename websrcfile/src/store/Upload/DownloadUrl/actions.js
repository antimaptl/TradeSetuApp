import {
  GET_UPLOAD_DOWNLOAD_URL,
  GET_UPLOAD_DOWNLOAD_URL_SUCCESSFUL,
  GET_UPLOAD_DOWNLOAD_URL_FAILED,
  CLEAR_UPLOAD_DOWNLOAD_URL_STATE,
} from "./actionTypes"

// Get Upload Download URL
export const getUploadDownloadUrl = ({ key, sensitive }) => {
  return {
    type: GET_UPLOAD_DOWNLOAD_URL,
    payload: { key, sensitive },
  }
}

export const getUploadDownloadUrlSuccessful = data => {
  return {
    type: GET_UPLOAD_DOWNLOAD_URL_SUCCESSFUL,
    payload: data,
  }
}

export const getUploadDownloadUrlFailed = error => {
  return {
    type: GET_UPLOAD_DOWNLOAD_URL_FAILED,
    payload: error,
  }
}

// Clear State
export const clearUploadDownloadUrlState = () => {
  return {
    type: CLEAR_UPLOAD_DOWNLOAD_URL_STATE,
  }
}
