import {
  UPDATE_LOADING_DOCUMENTS,
  UPDATE_LOADING_DOCUMENTS_SUCCESSFUL,
  UPDATE_LOADING_DOCUMENTS_FAILED,
  CLEAR_UPDATE_LOADING_DOCUMENTS_STATE,
} from "./actionTypes"

// Update loading documents
export const updateLoadingDocuments = (loadingId, documentsData) => ({
  type: UPDATE_LOADING_DOCUMENTS,
  payload: { loadingId, documentsData },
})

export const updateLoadingDocumentsSuccessful = (loading) => ({
  type: UPDATE_LOADING_DOCUMENTS_SUCCESSFUL,
  payload: loading,
})

export const updateLoadingDocumentsFailed = (error) => ({
  type: UPDATE_LOADING_DOCUMENTS_FAILED,
  payload: error,
})

export const clearUpdateLoadingDocumentsState = () => ({
  type: CLEAR_UPDATE_LOADING_DOCUMENTS_STATE,
})
