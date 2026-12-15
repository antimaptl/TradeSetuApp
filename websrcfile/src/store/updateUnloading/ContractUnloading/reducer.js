import {
  CREATE_CONTRACT_UNLOADING,
  CREATE_CONTRACT_UNLOADING_SUCCESSFUL,
  CREATE_CONTRACT_UNLOADING_FAILED,
  SUBMIT_PRE_UNLOADING,
  SUBMIT_PRE_UNLOADING_SUCCESSFUL,
  SUBMIT_PRE_UNLOADING_FAILED,
  GET_PRE_UNLOADING_DETAIL,
  GET_PRE_UNLOADING_DETAIL_SUCCESS,
  GET_PRE_UNLOADING_DETAIL_FAILED,
  SUBMIT_PRE_UNLOADING_SELLER_RESPONSE,
  SUBMIT_PRE_UNLOADING_SELLER_RESPONSE_SUCCESS,
  SUBMIT_PRE_UNLOADING_SELLER_RESPONSE_FAILED,
  UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO,
  UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO_SUCCESS,
  UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO_FAILED,
  CLEAR_CONTRACT_UNLOADING_STATE,
} from "./actionTypes"

const initialState = {
  contractUnloading: null,
  preUnloadingResponse: null,
  preUnloadingDetail: null,
  loading: false,
  error: null,
  success: false,
  creatingUnloading: false,
  submittingPreUnloading: false,
  loadingPreDetail: false,
  submittingSellerResponse: false,
  uploadingSamplingVideo: false,
}

const ContractUnloading = (state = initialState, action) => {
  switch (action.type) {
    case CREATE_CONTRACT_UNLOADING:
      return { ...state, creatingUnloading: true, loading: true, error: null, success: false }

    case CREATE_CONTRACT_UNLOADING_SUCCESSFUL:
      return { ...state, contractUnloading: action.payload, creatingUnloading: false, loading: false, success: true, error: null }

    case CREATE_CONTRACT_UNLOADING_FAILED:
      return { ...state, creatingUnloading: false, loading: false, error: action.payload, success: false }

    case SUBMIT_PRE_UNLOADING:
      return { ...state, submittingPreUnloading: true, loading: true, error: null, success: false }

    case SUBMIT_PRE_UNLOADING_SUCCESSFUL:
      return {
        ...state,
        preUnloadingResponse: action.payload,
        preUnloadingDetail: action.payload?.preUnloadingDetail || action.payload,
        submittingPreUnloading: false,
        loading: false,
        success: true,
        error: null,
      }

    case SUBMIT_PRE_UNLOADING_FAILED:
      return { ...state, submittingPreUnloading: false, loading: false, error: action.payload, success: false }

    case GET_PRE_UNLOADING_DETAIL:
      return { ...state, loadingPreDetail: true, error: null }

    case GET_PRE_UNLOADING_DETAIL_SUCCESS:
      return { ...state, preUnloadingDetail: action.payload, loadingPreDetail: false }

    case GET_PRE_UNLOADING_DETAIL_FAILED:
      return { ...state, loadingPreDetail: false, error: action.payload }

    case SUBMIT_PRE_UNLOADING_SELLER_RESPONSE:
      return { ...state, submittingSellerResponse: true, error: null }

    case SUBMIT_PRE_UNLOADING_SELLER_RESPONSE_SUCCESS:
      return {
        ...state,
        preUnloadingDetail: action.payload?.preUnloadingDetail || action.payload,
        submittingSellerResponse: false,
        success: true,
        error: null,
      }

    case SUBMIT_PRE_UNLOADING_SELLER_RESPONSE_FAILED:
      return { ...state, submittingSellerResponse: false, error: action.payload }

    case UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO:
      return { ...state, uploadingSamplingVideo: true, error: null }

    case UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO_SUCCESS:
      return {
        ...state,
        preUnloadingDetail: action.payload?.preUnloadingDetail || action.payload,
        uploadingSamplingVideo: false,
        success: true,
        error: null,
      }

    case UPLOAD_PRE_UNLOADING_SAMPLING_VIDEO_FAILED:
      return { ...state, uploadingSamplingVideo: false, error: action.payload }

    case CLEAR_CONTRACT_UNLOADING_STATE:
      return initialState

    default:
      return state
  }
}

export default ContractUnloading
