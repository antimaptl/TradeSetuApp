import * as t from "./actionTypes"

// Propose Settlement
export const proposeSettlement        = (data, invoiceFile) => ({ type: t.PROPOSE_SETTLEMENT, payload: { data, invoiceFile } })
export const proposeSettlementSuccess = (data) =>              ({ type: t.PROPOSE_SETTLEMENT_SUCCESS, payload: data })
export const proposeSettlementFail    = (error) =>             ({ type: t.PROPOSE_SETTLEMENT_FAIL, payload: error })
export const clearProposeSettlement   = () =>                  ({ type: t.CLEAR_PROPOSE_SETTLEMENT })

// Get All Settlements
export const getAllSettlements        = (status) => ({ type: t.GET_ALL_SETTLEMENTS, payload: status })
export const getAllSettlementsSuccess = (data)   => ({ type: t.GET_ALL_SETTLEMENTS_SUCCESS, payload: data })
export const getAllSettlementsFail    = (error)  => ({ type: t.GET_ALL_SETTLEMENTS_FAIL, payload: error })

// Get Settlement By ID
export const getSettlementById        = (id)    => ({ type: t.GET_SETTLEMENT_BY_ID, payload: id })
export const getSettlementByIdSuccess = (data)  => ({ type: t.GET_SETTLEMENT_BY_ID_SUCCESS, payload: data })
export const getSettlementByIdFail    = (error) => ({ type: t.GET_SETTLEMENT_BY_ID_FAIL, payload: error })
export const clearSettlementById      = ()      => ({ type: t.CLEAR_SETTLEMENT_BY_ID })

// Respond To Settlement
export const respondToSettlement        = (id, action, commodities) => ({ type: t.RESPOND_TO_SETTLEMENT, payload: { id, action, commodities } })
export const respondToSettlementSuccess = (data)  => ({ type: t.RESPOND_TO_SETTLEMENT_SUCCESS, payload: data })
export const respondToSettlementFail    = (error) => ({ type: t.RESPOND_TO_SETTLEMENT_FAIL, payload: error })
export const clearRespondToSettlement   = ()      => ({ type: t.CLEAR_RESPOND_TO_SETTLEMENT })

// Cancel Settlement
export const cancelSettlement        = (id)    => ({ type: t.CANCEL_SETTLEMENT, payload: id })
export const cancelSettlementSuccess = (data)  => ({ type: t.CANCEL_SETTLEMENT_SUCCESS, payload: data })
export const cancelSettlementFail    = (error) => ({ type: t.CANCEL_SETTLEMENT_FAIL, payload: error })
export const clearCancelSettlement   = ()      => ({ type: t.CLEAR_CANCEL_SETTLEMENT })

// Upload Settlement Invoice
export const uploadSettlementInvoice        = (id, file, contract_id) => ({ type: t.UPLOAD_SETTLEMENT_INVOICE, payload: { id, file, contract_id } })
export const uploadSettlementInvoiceSuccess = (data)     => ({ type: t.UPLOAD_SETTLEMENT_INVOICE_SUCCESS, payload: data })
export const uploadSettlementInvoiceFail    = (error)    => ({ type: t.UPLOAD_SETTLEMENT_INVOICE_FAIL, payload: error })
export const clearUploadSettlementInvoice   = ()         => ({ type: t.CLEAR_UPLOAD_SETTLEMENT_INVOICE })
