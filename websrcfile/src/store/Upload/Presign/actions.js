import {
  REQUEST_UPLOAD_PRESIGN,
  REQUEST_UPLOAD_PRESIGN_SUCCESSFUL,
  REQUEST_UPLOAD_PRESIGN_FAILED,
  CLEAR_UPLOAD_PRESIGN_STATE,
} from "./actionTypes"

// Request Upload Presign
export const requestUploadPresign = ({ file_name, file_size, mime_type, resource_type, contract_id }) => {
  return {
    type: REQUEST_UPLOAD_PRESIGN,
    payload: { file_name, file_size, mime_type, resource_type, contract_id },
  }
}

export const requestUploadPresignSuccessful = data => {
  return {
    type: REQUEST_UPLOAD_PRESIGN_SUCCESSFUL,
    payload: data,
  }
}

export const requestUploadPresignFailed = error => {
  return {
    type: REQUEST_UPLOAD_PRESIGN_FAILED,
    payload: error,
  }
}

// Clear State
export const clearUploadPresignState = () => {
  return {
    type: CLEAR_UPLOAD_PRESIGN_STATE,
  }
}
