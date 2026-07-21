import {
  DELETE_UPLOAD_FILE,
  DELETE_UPLOAD_FILE_SUCCESSFUL,
  DELETE_UPLOAD_FILE_FAILED,
  CLEAR_DELETE_UPLOAD_FILE_STATE,
} from "./actionTypes"

// Delete Upload File
export const deleteUploadFile = ({ key }) => {
  return {
    type: DELETE_UPLOAD_FILE,
    payload: { key },
  }
}

export const deleteUploadFileSuccessful = () => {
  return {
    type: DELETE_UPLOAD_FILE_SUCCESSFUL,
  }
}

export const deleteUploadFileFailed = error => {
  return {
    type: DELETE_UPLOAD_FILE_FAILED,
    payload: error,
  }
}

// Clear State
export const clearDeleteUploadFileState = () => {
  return {
    type: CLEAR_DELETE_UPLOAD_FILE_STATE,
  }
}
