import {
  SUBMIT_INTERIM_UNLOADING,
  SUBMIT_INTERIM_UNLOADING_SUCCESSFUL,
  SUBMIT_INTERIM_UNLOADING_FAILED,
  GET_ALL_INTERIM_REPORTS,
  GET_ALL_INTERIM_REPORTS_SUCCESS,
  GET_ALL_INTERIM_REPORTS_FAILED,
  SUBMIT_INTERIM_REPORT_SELLER_RESPONSE,
  SUBMIT_INTERIM_REPORT_SELLER_RESPONSE_SUCCESS,
  SUBMIT_INTERIM_REPORT_SELLER_RESPONSE_FAILED,
  UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO,
  UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO_SUCCESS,
  UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO_FAILED,
  CLEAR_INTERIM_UNLOADING_STATE,
} from "./actionTypes"

const initialState = {
  interimResponse: null,
  interimReports: [],
  loadingReports: false,
  submittingSellerResponse: false,
  uploadingSamplingVideo: false,
  loading: false,
  error: null,
  success: false,
}

const InterimUnloading = (state = initialState, action) => {
  switch (action.type) {
    case SUBMIT_INTERIM_UNLOADING:
      return { ...state, loading: true, error: null, success: false }

    case SUBMIT_INTERIM_UNLOADING_SUCCESSFUL:
      return { ...state, interimResponse: action.payload, loading: false, success: true, error: null }

    case SUBMIT_INTERIM_UNLOADING_FAILED:
      return { ...state, error: action.payload, loading: false, success: false }

    case GET_ALL_INTERIM_REPORTS:
      return { ...state, loadingReports: true, error: null }

    case GET_ALL_INTERIM_REPORTS_SUCCESS:
      return { ...state, interimReports: action.payload, loadingReports: false }

    case GET_ALL_INTERIM_REPORTS_FAILED:
      return { ...state, loadingReports: false, error: action.payload }

    case SUBMIT_INTERIM_REPORT_SELLER_RESPONSE:
      return { ...state, submittingSellerResponse: true, error: null }

    case SUBMIT_INTERIM_REPORT_SELLER_RESPONSE_SUCCESS: {
      const updatedReport = action.payload?.interimReport || action.payload
      return {
        ...state,
        interimReports: state.interimReports.map(r =>
          r.id === updatedReport?.id ? updatedReport : r
        ),
        submittingSellerResponse: false,
        success: true,
        error: null,
      }
    }

    case SUBMIT_INTERIM_REPORT_SELLER_RESPONSE_FAILED:
      return { ...state, submittingSellerResponse: false, error: action.payload }

    case UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO:
      return { ...state, uploadingSamplingVideo: true, error: null }

    case UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO_SUCCESS: {
      const updatedReport = action.payload?.interimReport || action.payload
      return {
        ...state,
        interimReports: state.interimReports.map(r =>
          r.id === updatedReport?.id ? updatedReport : r
        ),
        uploadingSamplingVideo: false,
        success: true,
        error: null,
      }
    }

    case UPLOAD_INTERIM_REPORT_SAMPLING_VIDEO_FAILED:
      return { ...state, uploadingSamplingVideo: false, error: action.payload }

    case CLEAR_INTERIM_UNLOADING_STATE:
      return initialState

    default:
      return state
  }
}

export default InterimUnloading


