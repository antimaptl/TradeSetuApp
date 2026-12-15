import {
  SUBMIT_POST_UNLOADING,
  SUBMIT_POST_UNLOADING_SUCCESSFUL,
  SUBMIT_POST_UNLOADING_FAILED,
  CLEAR_POST_UNLOADING_STATE,
  GET_POST_UNLOADING_DETAIL,
  GET_POST_UNLOADING_DETAIL_SUCCESS,
  GET_POST_UNLOADING_DETAIL_FAILED,
  SUBMIT_POST_UNLOADING_SELLER_RESPONSE,
  SUBMIT_POST_UNLOADING_SELLER_RESPONSE_SUCCESS,
  SUBMIT_POST_UNLOADING_SELLER_RESPONSE_FAILED,
  SUBMIT_POST_UNLOADING_LIABILITY_CHOICE,
  SUBMIT_POST_UNLOADING_LIABILITY_CHOICE_SUCCESS,
  SUBMIT_POST_UNLOADING_LIABILITY_CHOICE_FAILED,
  SUBMIT_POST_UNLOADING_FINAL_REPORT,
  SUBMIT_POST_UNLOADING_FINAL_REPORT_SUCCESS,
  SUBMIT_POST_UNLOADING_FINAL_REPORT_FAILED,
  SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE,
  SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE_SUCCESS,
  SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE_FAILED,
} from "./actionTypes"

const initialState = {
  postResponse: null,
  postDetail: null,
  loading: false,
  loadingDetail: false,
  submittingSellerResponse: false,
  submittingLiabilityChoice: false,
  submittingFinalReport: false,
  submittingClaimHeadResponse: false,
  error: null,
  detailError: null,
  sellerResponseError: null,
  liabilityChoiceError: null,
  finalReportError: null,
  claimHeadResponseError: null,
  success: false,
  sellerResponseSuccess: false,
  liabilityChoiceSuccess: false,
  finalReportSuccess: false,
  claimHeadResponseSuccess: false,
}

const PostUnloading = (state = initialState, action) => {
  switch (action.type) {
    case SUBMIT_POST_UNLOADING:
      return { ...state, loading: true, error: null, success: false }

    case SUBMIT_POST_UNLOADING_SUCCESSFUL:
      return { ...state, postResponse: action.payload, postDetail: action.payload?.postUnloadingDetail || action.payload, loading: false, success: true, error: null }

    case SUBMIT_POST_UNLOADING_FAILED:
      return { ...state, error: action.payload, loading: false, success: false }

    case GET_POST_UNLOADING_DETAIL:
      return { ...state, loadingDetail: true, detailError: null }

    case GET_POST_UNLOADING_DETAIL_SUCCESS:
      return { ...state, postDetail: action.payload, loadingDetail: false, detailError: null }

    case GET_POST_UNLOADING_DETAIL_FAILED:
      return { ...state, detailError: action.payload, loadingDetail: false }

    case SUBMIT_POST_UNLOADING_SELLER_RESPONSE:
      return { ...state, submittingSellerResponse: true, sellerResponseError: null, sellerResponseSuccess: false }

    case SUBMIT_POST_UNLOADING_SELLER_RESPONSE_SUCCESS:
      return { ...state, postDetail: action.payload?.postUnloadingDetail || action.payload, submittingSellerResponse: false, sellerResponseSuccess: true, sellerResponseError: null }

    case SUBMIT_POST_UNLOADING_SELLER_RESPONSE_FAILED:
      return { ...state, sellerResponseError: action.payload, submittingSellerResponse: false, sellerResponseSuccess: false }

    case SUBMIT_POST_UNLOADING_LIABILITY_CHOICE:
      return {
        ...state,
        submittingLiabilityChoice: true,
        liabilityChoiceError: null,
        liabilityChoiceSuccess: false,
      }

    case SUBMIT_POST_UNLOADING_LIABILITY_CHOICE_SUCCESS:
      return {
        ...state,
        postDetail: action.payload?.postUnloadingDetail || action.payload,
        submittingLiabilityChoice: false,
        liabilityChoiceSuccess: true,
        liabilityChoiceError: null,
      }

    case SUBMIT_POST_UNLOADING_LIABILITY_CHOICE_FAILED:
      return {
        ...state,
        liabilityChoiceError: action.payload,
        submittingLiabilityChoice: false,
        liabilityChoiceSuccess: false,
      }

    case SUBMIT_POST_UNLOADING_FINAL_REPORT:
      return {
        ...state,
        submittingFinalReport: true,
        finalReportError: null,
        finalReportSuccess: false,
      }

    case SUBMIT_POST_UNLOADING_FINAL_REPORT_SUCCESS:
      return {
        ...state,
        postResponse: action.payload,
        postDetail: action.payload?.postUnloadingDetail || action.payload,
        submittingFinalReport: false,
        finalReportSuccess: true,
        finalReportError: null,
      }

    case SUBMIT_POST_UNLOADING_FINAL_REPORT_FAILED:
      return {
        ...state,
        finalReportError: action.payload,
        submittingFinalReport: false,
        finalReportSuccess: false,
      }

    case SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE:
      return {
        ...state,
        submittingClaimHeadResponse: true,
        claimHeadResponseError: null,
        claimHeadResponseSuccess: false,
      }

    case SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE_SUCCESS:
      return {
        ...state,
        postDetail: action.payload?.postUnloadingDetail || action.payload,
        submittingClaimHeadResponse: false,
        claimHeadResponseSuccess: true,
        claimHeadResponseError: null,
      }

    case SUBMIT_POST_UNLOADING_CLAIM_HEAD_RESPONSE_FAILED:
      return {
        ...state,
        claimHeadResponseError: action.payload,
        submittingClaimHeadResponse: false,
        claimHeadResponseSuccess: false,
      }

    case CLEAR_POST_UNLOADING_STATE:
      return initialState

    default:
      return state
  }
}

export default PostUnloading
