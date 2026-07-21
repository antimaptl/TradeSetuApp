import { call, put, takeEvery } from "redux-saga/effects"
import axios from "axios"
import {
  CREATE_NEW_CONTRACT,
  GET_USERS_BY_ENTITY_IDS,
} from "./actionTypes"
import {
  createNewContractSuccessful,
  createNewContractFailed,
  getUsersByEntityIdsSuccessful,
  getUsersByEntityIdsFailed,
} from "./actions"
import {
  postJwtCreateContract,
  getJwtUsersByEntityIds,
  postJwtUploadPresign,
} from "../../../helpers/fakebackend_helper"

// Create New Contract Saga
function* createNewContractSaga({ payload: { contractData, specFiles } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      // Start with a shallow copy of contractData so we can safely replace commodityDetails
      let finalContractData = contractData

      // Upload specification/rebate schedule documents to S3 before submitting
      if (specFiles && specFiles.length > 0) {
        // Clone commodityDetails so we can update file_path after each upload
        const updatedDetails = contractData.commodityDetails.map(function(d) { return Object.assign({}, d) })

        for (let si = 0; si < specFiles.length; si++) {
          const sf = specFiles[si]
          const file = sf.file
          const commodityIndex = sf.commodityIndex

          const presignData = yield call(postJwtUploadPresign, {
            file_name: file.name,
            file_size: file.size,
            mime_type: file.type || "application/octet-stream",
            resource_type: "contract_specification_rebate_schedule",
            contract_id: contractData?.contract_id,
          })
          yield call(
            [axios, axios.put],
            presignData.upload_url,
            file,
            { headers: { "Content-Type": file.type || "application/octet-stream" } }
          )
          updatedDetails[commodityIndex] = Object.assign({}, updatedDetails[commodityIndex], {
            file_path: presignData.object_key,
          })
        }

        finalContractData = Object.assign({}, contractData, { commodityDetails: updatedDetails })
      }

      const response = yield call(postJwtCreateContract, finalContractData)
      yield put(createNewContractSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(createNewContractFailed(errMsg))
  }
}

// Get Users By Entity IDs Saga
function* getUsersByEntityIdsSaga({ payload }) {
  try {
    const { entityIds, fieldType } = payload
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtUsersByEntityIds, entityIds)
      // Response is a direct array
      console.log('Raw API response for', fieldType, ':', response)
      const users = Array.isArray(response) ? response : (response.data || response)
      console.log('Users fetched for', fieldType, ':', users)
      yield put(getUsersByEntityIdsSuccessful(users, fieldType))
    }
  } catch (error) {
    console.error('Error fetching users:', error)
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error)
    yield put(getUsersByEntityIdsFailed(errMsg))
  }
}

function* createNewContractWatcherSaga() {
  yield takeEvery(CREATE_NEW_CONTRACT, createNewContractSaga)
  yield takeEvery(GET_USERS_BY_ENTITY_IDS, getUsersByEntityIdsSaga)
}

export default createNewContractWatcherSaga
