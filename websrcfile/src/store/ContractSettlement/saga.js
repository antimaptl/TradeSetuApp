import { call, put, takeLatest } from "redux-saga/effects"
import axios from "axios"
import * as t from "./actionTypes"
import * as actions from "./actions"
import {
  postJwtCreateSettlement,
  getJwtAllSettlements,
  getJwtSettlementById,
  postJwtRespondToSettlement,
  postJwtCancelSettlement,
  postJwtUploadSettlementInvoice,
  postJwtUploadPresign,
} from "helpers/fakebackend_helper"

// Helper: extract error message following project template pattern
const extractError = (error) =>
  (error && error.response && error.response.data && error.response.data.message) ||
  (error && error.response && error.response.data && error.response.data.error) ||
  (error && error.message) ||
  String(error)

const isRecoverableSettlementListError = (error) => {
  const message = extractError(error)
  return /Unknown column ['"]initiatingCompany\.company_name['"] in ['"]field list['"]/i.test(message)
}

// ── Propose Settlement ─────────────────────────────────────────────────────────
// The propose form does NOT take an invoice — invoice upload is post-acceptance.
// This saga simply POSTs the proposal payload.
function* proposeSettlementSaga({ payload: { data } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(postJwtCreateSettlement, data)
      const body = response.data || response
      yield put(actions.proposeSettlementSuccess(body))
    }
  } catch (error) {
    yield put(actions.proposeSettlementFail(extractError(error)))
  }
}

// ── Get All Settlements ────────────────────────────────────────────────────────
function* getAllSettlementsSaga({ payload: status }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtAllSettlements, status)
      const body = response.data || response
      const list = Array.isArray(body)
        ? body
        : Array.isArray(body?.data)
          ? body.data
          : Array.isArray(body?.data?.rows)
            ? body.data.rows
            : Array.isArray(body?.data?.items)
              ? body.data.items
              : Array.isArray(body?.rows)
                ? body.rows
                : Array.isArray(body?.items)
                  ? body.items
                  : []
      yield put(actions.getAllSettlementsSuccess(list))
    }
  } catch (error) {
    if (isRecoverableSettlementListError(error)) {
      yield put(actions.getAllSettlementsSuccess([]))
      return
    }
    yield put(actions.getAllSettlementsFail(extractError(error)))
  }
}

// ── Get Settlement By ID ───────────────────────────────────────────────────────
function* getSettlementByIdSaga({ payload: id }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtSettlementById, id)
      const body = response.data || response
      const detail = body?.data?.settlement || body?.data || body
      yield put(actions.getSettlementByIdSuccess(detail))
    }
  } catch (error) {
    if (isRecoverableSettlementListError(error)) {
      yield put(actions.getSettlementByIdSuccess(null))
      return
    }
    yield put(actions.getSettlementByIdFail(extractError(error)))
  }
}

// ── Respond To Settlement (accept | counter) ──────────────────────────────────
function* respondToSettlementSaga({ payload: { id, action, commodities } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const body = { action }
      if (action === "counter" && commodities && commodities.length > 0) {
        body.commodities = commodities
      }
      const response = yield call(postJwtRespondToSettlement, id, body)
      const responseBody = response.data || response
      yield put(actions.respondToSettlementSuccess(responseBody))
    }
  } catch (error) {
    yield put(actions.respondToSettlementFail(extractError(error)))
  }
}

// ── Cancel Settlement ─────────────────────────────────────────────────────────
function* cancelSettlementSaga({ payload: id }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(postJwtCancelSettlement, id)
      const body = response.data || response
      yield put(actions.cancelSettlementSuccess(body))
    }
  } catch (error) {
    yield put(actions.cancelSettlementFail(extractError(error)))
  }
}

// ── Upload Settlement Invoice ─────────────────────────────────────────────────
// Step 1: presign  → Step 2: PUT file to S3  → Step 3: POST object_key to API
function* uploadSettlementInvoiceSaga({ payload: { id, file, contract_id } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const presignData = yield call(postJwtUploadPresign, {
        file_name:     file.name,
        file_size:     file.size,
        mime_type:     file.type || "application/octet-stream",
        resource_type: "contract_settlement_invoice",
        contract_id,
      })
      yield call(
        [axios, axios.put],
        presignData.upload_url,
        file,
        { headers: { "Content-Type": file.type || "application/octet-stream" } }
      )
      const response = yield call(postJwtUploadSettlementInvoice, id, presignData.object_key)
      const body = response.data || response
      yield put(actions.uploadSettlementInvoiceSuccess(body))
    }
  } catch (error) {
    yield put(actions.uploadSettlementInvoiceFail(extractError(error)))
  }
}

// ── Root Watcher ──────────────────────────────────────────────────────────────
function* ContractSettlementSaga() {
  yield takeLatest(t.PROPOSE_SETTLEMENT,         proposeSettlementSaga)
  yield takeLatest(t.GET_ALL_SETTLEMENTS,         getAllSettlementsSaga)
  yield takeLatest(t.GET_SETTLEMENT_BY_ID,        getSettlementByIdSaga)
  yield takeLatest(t.RESPOND_TO_SETTLEMENT,       respondToSettlementSaga)
  yield takeLatest(t.CANCEL_SETTLEMENT,           cancelSettlementSaga)
  yield takeLatest(t.UPLOAD_SETTLEMENT_INVOICE,   uploadSettlementInvoiceSaga)
}

export default ContractSettlementSaga
