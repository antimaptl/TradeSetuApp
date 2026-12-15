import {
  SUBMIT_REJECT_CONSIGNMENT,
  SUBMIT_REJECT_CONSIGNMENT_SUCCESSFUL,
  SUBMIT_REJECT_CONSIGNMENT_FAILED,
  CLEAR_REJECT_CONSIGNMENT_STATE,
  GET_ALL_REJECTED_CONSIGNMENTS,
  GET_ALL_REJECTED_CONSIGNMENTS_SUCCESS,
  GET_ALL_REJECTED_CONSIGNMENTS_FAILED,
  SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE,
  SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE_SUCCESS,
  SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE_FAILED,
  SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION,
  SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION_SUCCESS,
  SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION_FAILED,
} from "./actionTypes"

const initialState = {
  rejectionResponse: null,
  rejections: [],
  updatedRejection: null,
  loading: false,
  loadingRejections: false,
  submittingSellerResponse: false,
  submittingBuyerRevision: false,
  error: null,
  listError: null,
  sellerResponseError: null,
  buyerRevisionError: null,
  success: false,
  sellerResponseSuccess: false,
  buyerRevisionSuccess: false,
}

const updateRejectionInList = (list, updated) =>
  list.map(r => (r.id === updated.id ? updated : r))

const RejectConsignment = (state = initialState, action) => {
  switch (action.type) {
    case SUBMIT_REJECT_CONSIGNMENT:
      return { ...state, loading: true, error: null, success: false }
    case SUBMIT_REJECT_CONSIGNMENT_SUCCESSFUL: {
      const newRej = action.payload?.rejectedConsignment || action.payload
      return { ...state, rejectionResponse: action.payload, rejections: [...state.rejections, newRej], loading: false, success: true, error: null }
    }
    case SUBMIT_REJECT_CONSIGNMENT_FAILED:
      return { ...state, error: action.payload, loading: false, success: false }

    case GET_ALL_REJECTED_CONSIGNMENTS:
      return { ...state, loadingRejections: true, listError: null }
    case GET_ALL_REJECTED_CONSIGNMENTS_SUCCESS:
      return { ...state, rejections: action.payload, loadingRejections: false }
    case GET_ALL_REJECTED_CONSIGNMENTS_FAILED:
      return { ...state, listError: action.payload, loadingRejections: false }

    case SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE:
      return { ...state, submittingSellerResponse: true, sellerResponseError: null, sellerResponseSuccess: false }
    case SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE_SUCCESS: {
      const updated = action.payload?.rejectedConsignment || action.payload
      return { ...state, updatedRejection: updated, rejections: updateRejectionInList(state.rejections, updated), submittingSellerResponse: false, sellerResponseSuccess: true }
    }
    case SUBMIT_REJECT_CONSIGNMENT_SELLER_RESPONSE_FAILED:
      return { ...state, sellerResponseError: action.payload, submittingSellerResponse: false, sellerResponseSuccess: false }

    case SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION:
      return { ...state, submittingBuyerRevision: true, buyerRevisionError: null, buyerRevisionSuccess: false }
    case SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION_SUCCESS: {
      const updated = action.payload?.rejectedConsignment || action.payload
      return { ...state, updatedRejection: updated, rejections: updateRejectionInList(state.rejections, updated), submittingBuyerRevision: false, buyerRevisionSuccess: true }
    }
    case SUBMIT_REJECT_CONSIGNMENT_BUYER_REVISION_FAILED:
      return { ...state, buyerRevisionError: action.payload, submittingBuyerRevision: false, buyerRevisionSuccess: false }

    case CLEAR_REJECT_CONSIGNMENT_STATE:
      return initialState

    default:
      return state
  }
}

export default RejectConsignment
