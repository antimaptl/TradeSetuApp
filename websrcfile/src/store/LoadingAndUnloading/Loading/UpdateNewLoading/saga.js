import { call, put, takeEvery } from "redux-saga/effects"
import axios from "axios"
import { SEARCH_LOADING_CONTRACTS, GET_ALL_CONTRACTS_FOR_LOADING, UPDATE_LOADING } from "./actionTypes"
import {
  searchLoadingContractsSuccessful,
  searchLoadingContractsFailed,
  getAllContractsForLoadingSuccessful,
  getAllContractsForLoadingFailed,
  updateLoadingSuccessful,
  updateLoadingFailed,
} from "./actions"
import { getJwtSearchContracts, getJwtAllContractsWithInvoicesLoading, postJwtAddContractLoading, postJwtUploadPresign } from "helpers/fakebackend_helper"

// Search contracts saga for loading
function* searchLoadingContractsSaga({ payload: searchParams }) {
  try {
    // Get all contracts first
    const allContracts = yield call(getJwtAllContractsWithInvoicesLoading)
    
    // Client-side filtering
    let filteredContracts = allContracts
    
    if (searchParams.seller) {
      filteredContracts = filteredContracts.filter(contract => 
        contract.seller_name?.toLowerCase().includes(searchParams.seller.toLowerCase())
      )
    }
    if (searchParams.buyer) {
      filteredContracts = filteredContracts.filter(contract => 
        contract.buyer_name?.toLowerCase().includes(searchParams.buyer.toLowerCase())
      )
    }
    if (searchParams.commodity) {
      filteredContracts = filteredContracts.filter(contract => {
        const commodities = contract.commodityDetails || contract.commodity_details || []
        return commodities.some(c => c.commodity_name?.toLowerCase().includes(searchParams.commodity.toLowerCase()))
      })
    }
    if (searchParams.contractno) {
      filteredContracts = filteredContracts.filter(contract => 
        (contract.contract_number || contract.contract_no)?.toLowerCase().includes(searchParams.contractno.toLowerCase())
      )
    }
    if (searchParams.price) {
      filteredContracts = filteredContracts.filter(contract => {
        const commodities = contract.commodityDetails || contract.commodity_details || []
        return commodities.some(c => parseFloat(c.price) === parseFloat(searchParams.price))
      })
    }
    if (searchParams.contractDeliveryStartDate) {
      filteredContracts = filteredContracts.filter(contract => 
        new Date(contract.delivery_period_from) >= new Date(searchParams.contractDeliveryStartDate)
      )
    }
    if (searchParams.contractDeliveryendDate) {
      filteredContracts = filteredContracts.filter(contract => 
        new Date(contract.delivery_period_to) <= new Date(searchParams.contractDeliveryendDate)
      )
    }
    
    yield put(searchLoadingContractsSuccessful(filteredContracts))
  } catch (error) {
    yield put(searchLoadingContractsFailed(error.response?.data?.message || error.message))
  }
}

// Get all contracts for loading saga
function* getAllContractsForLoadingSaga() {
  try {
    const response = yield call(getJwtAllContractsWithInvoicesLoading)
    yield put(getAllContractsForLoadingSuccessful(response))
  } catch (error) {
    yield put(getAllContractsForLoadingFailed(error.response?.data?.message || error.message))
  }
}

// Mapping from UI document name → { API field name, S3 resource type }
const DOC_FIELD_MAP = {
  "Invoice":              { field: "invoice",            resourceType: "contract_loading_invoice" },
  "Bilti":               { field: "bilti",              resourceType: "contract_loading_bilti" },
  "Weight Scale Ticket": { field: "weight_scale_ticket", resourceType: "contract_loading_weight_ticket" },
  "Quality Report":      { field: "quality_report",     resourceType: "contract_loading_quality_report" },
  "Mandi NOC":           { field: "mandi_noc",          resourceType: "contract_loading_mandi_noc" },
  "E-way Bill":          { field: "e_way_bill",         resourceType: "contract_loading_eway_bill" },
  "Insurance":           { field: "insurance",          resourceType: "contract_loading_insurance" },
  "Other Documents":     { field: "other_documents",    resourceType: "contract_loading_other_docs" },
}

// Update loading saga
function* updateLoadingSaga({ payload: { loadingData, documentFiles } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const finalLoadingData = Object.assign({}, loadingData)

      // Upload each document to R2/S3 and attach the returned object_key
      const entries = Object.entries(documentFiles || {})
      for (let i = 0; i < entries.length; i++) {
        const docName = entries[i][0]
        const file    = entries[i][1]
        const config  = DOC_FIELD_MAP[docName]
        if (!config || !file) continue

        const presignData = yield call(postJwtUploadPresign, {
          file_name:     file.name,
          file_size:     file.size,
          mime_type:     file.type || "application/octet-stream",
          resource_type: config.resourceType,
          contract_id:   finalLoadingData.contract_id,
        })

        yield call(
          [axios, axios.put],
          presignData.upload_url,
          file,
          { headers: { "Content-Type": file.type || "application/octet-stream" } }
        )

        finalLoadingData[config.field] = presignData.object_key
      }

      const response = yield call(postJwtAddContractLoading, finalLoadingData)
      yield put(updateLoadingSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(updateLoadingFailed(errMsg))
  }
}

function* updateNewLoadingSaga() {
  yield takeEvery(SEARCH_LOADING_CONTRACTS, searchLoadingContractsSaga)
  yield takeEvery(GET_ALL_CONTRACTS_FOR_LOADING, getAllContractsForLoadingSaga)
  yield takeEvery(UPDATE_LOADING, updateLoadingSaga)
}

export default updateNewLoadingSaga
