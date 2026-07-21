import {
  UPDATE_LOADING_DOCUMENTS,
  UPDATE_LOADING_DOCUMENTS_SUCCESSFUL,
  UPDATE_LOADING_DOCUMENTS_FAILED,
  CLEAR_UPDATE_LOADING_DOCUMENTS_STATE,
} from "./actionTypes"

const initialState = {
  loading: false,
  error: null,
  success: false,
  updatedLoading: null,
}

const updateLoadingDocuments = (state = initialState, action) => {
  switch (action.type) {
    case UPDATE_LOADING_DOCUMENTS:
      return {
        ...state,
        loading: true,
        error: null,
        success: false,
      }

    case UPDATE_LOADING_DOCUMENTS_SUCCESSFUL:
      return {
        ...state,
        loading: false,
        updatedLoading: action.payload,
        success: true,
        error: null,
      }

    case UPDATE_LOADING_DOCUMENTS_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
        success: false,
      }

    case CLEAR_UPDATE_LOADING_DOCUMENTS_STATE:
      return initialState

    default:
      return state
  }
}

export default updateLoadingDocuments
