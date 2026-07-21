import * as t from "./actionTypes"

const initialState = {
  // Propose Settlement
  proposeLoading: false,
  proposeSuccess: false,
  proposeError:   null,
  proposedSettlement: null,

  // All Settlements List
  settlements:        [],
  settlementsLoading: false,
  settlementsError:   null,

  // Settlement By ID (detail + turn_info)
  settlement:        null,
  settlementLoading: false,
  settlementError:   null,

  // Respond (accept | counter)
  respondLoading: false,
  respondSuccess: false,
  respondError:   null,

  // Cancel
  cancelLoading: false,
  cancelSuccess: false,
  cancelError:   null,

  // Upload Invoice
  uploadLoading: false,
  uploadSuccess: false,
  uploadError:   null,
}

const ContractSettlementReducer = (state = initialState, action) => {
  switch (action.type) {
    // ── Propose ──
    case t.PROPOSE_SETTLEMENT:
      return { ...state, proposeLoading: true, proposeSuccess: false, proposeError: null, proposedSettlement: null }
    case t.PROPOSE_SETTLEMENT_SUCCESS:
      return { ...state, proposeLoading: false, proposeSuccess: true, proposedSettlement: action.payload }
    case t.PROPOSE_SETTLEMENT_FAIL:
      return { ...state, proposeLoading: false, proposeError: action.payload }
    case t.CLEAR_PROPOSE_SETTLEMENT:
      return { ...state, proposeLoading: false, proposeSuccess: false, proposeError: null, proposedSettlement: null }

    // ── All Settlements ──
    case t.GET_ALL_SETTLEMENTS:
      return { ...state, settlementsLoading: true, settlementsError: null }
    case t.GET_ALL_SETTLEMENTS_SUCCESS:
      return { ...state, settlementsLoading: false, settlements: action.payload }
    case t.GET_ALL_SETTLEMENTS_FAIL:
      return { ...state, settlementsLoading: false, settlementsError: action.payload }

    // ── Settlement By ID ──
    case t.GET_SETTLEMENT_BY_ID:
      return { ...state, settlementLoading: true, settlementError: null, settlement: null }
    case t.GET_SETTLEMENT_BY_ID_SUCCESS:
      return { ...state, settlementLoading: false, settlement: action.payload }
    case t.GET_SETTLEMENT_BY_ID_FAIL:
      return { ...state, settlementLoading: false, settlementError: action.payload }
    case t.CLEAR_SETTLEMENT_BY_ID:
      return { ...state, settlement: null, settlementLoading: false, settlementError: null }

    // ── Respond ──
    case t.RESPOND_TO_SETTLEMENT:
      return { ...state, respondLoading: true, respondSuccess: false, respondError: null }
    case t.RESPOND_TO_SETTLEMENT_SUCCESS:
      return { ...state, respondLoading: false, respondSuccess: true }
    case t.RESPOND_TO_SETTLEMENT_FAIL:
      return { ...state, respondLoading: false, respondError: action.payload }
    case t.CLEAR_RESPOND_TO_SETTLEMENT:
      return { ...state, respondLoading: false, respondSuccess: false, respondError: null }

    // ── Cancel ──
    case t.CANCEL_SETTLEMENT:
      return { ...state, cancelLoading: true, cancelSuccess: false, cancelError: null }
    case t.CANCEL_SETTLEMENT_SUCCESS:
      return { ...state, cancelLoading: false, cancelSuccess: true }
    case t.CANCEL_SETTLEMENT_FAIL:
      return { ...state, cancelLoading: false, cancelError: action.payload }
    case t.CLEAR_CANCEL_SETTLEMENT:
      return { ...state, cancelLoading: false, cancelSuccess: false, cancelError: null }

    // ── Upload Invoice ──
    case t.UPLOAD_SETTLEMENT_INVOICE:
      return { ...state, uploadLoading: true, uploadSuccess: false, uploadError: null }
    case t.UPLOAD_SETTLEMENT_INVOICE_SUCCESS:
      return { ...state, uploadLoading: false, uploadSuccess: true }
    case t.UPLOAD_SETTLEMENT_INVOICE_FAIL:
      return { ...state, uploadLoading: false, uploadError: action.payload }
    case t.CLEAR_UPLOAD_SETTLEMENT_INVOICE:
      return { ...state, uploadLoading: false, uploadSuccess: false, uploadError: null }

    default:
      return state
  }
}

export default ContractSettlementReducer
