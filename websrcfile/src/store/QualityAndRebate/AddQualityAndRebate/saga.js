import { takeEvery, fork, put, all, call } from "redux-saga/effects"
import axios from "axios"

import { 
  GET_CATEGORIES,
  GET_SUBCATEGORIES,
  GET_VARIETIES,
  ADD_QUALITY_REBATE_SCHEDULE,
} from "./actionTypes"

import { 
  getCategoriesSuccessful,
  getCategoriesFailed,
  getSubcategoriesSuccessful,
  getSubcategoriesFailed,
  getVarietiesSuccessful,
  getVarietiesFailed,
  addQualityRebateScheduleSuccessful,
  addQualityRebateScheduleFailed,
} from "./actions"

import {
  getJwtCategories,
  getJwtSubcategories,
  getJwtVarieties,
  postJwtQualityRebateSchedule,
  postJwtUploadPresign,
} from "../../../helpers/fakebackend_helper"

// Get Categories
function* getCategories({ payload: { companyId } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtCategories, companyId)
      yield put(getCategoriesSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(getCategoriesFailed(errMsg))
  }
}

// Get Subcategories
function* getSubcategories({ payload: { categoryId } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtSubcategories, categoryId)
      yield put(getSubcategoriesSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(getSubcategoriesFailed(errMsg))
  }
}

// Get Varieties
function* getVarieties({ payload: { subcategoryId } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtVarieties, subcategoryId)
      yield put(getVarietiesSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(getVarietiesFailed(errMsg))
  }
}

// Add Quality Rebate Schedule
function* addQualityRebateSchedule({ payload: { schedule, uploadedFile } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      let finalSchedule = { ...schedule }

      // If a file was attached, do presign → R2 PUT before submitting
      if (uploadedFile) {
        const presignData = yield call(postJwtUploadPresign, {
          file_name: uploadedFile.name,
          file_size: uploadedFile.size,
          mime_type: uploadedFile.type,
          resource_type: "quality_rebate",
          contract_id: schedule?.contract_id,
        })
        yield call(
          [axios, axios.put],
          presignData.upload_url,
          uploadedFile,
          { headers: { "Content-Type": uploadedFile.type } }
        )
        finalSchedule.file_path = presignData.object_key
      }

      const response = yield call(postJwtQualityRebateSchedule, finalSchedule)
      yield put(addQualityRebateScheduleSuccessful(response.schedule || response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.error) ||
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(addQualityRebateScheduleFailed(errMsg))
  }
}

export function* watchGetCategories() {
  yield takeEvery(GET_CATEGORIES, getCategories)
}

export function* watchGetSubcategories() {
  yield takeEvery(GET_SUBCATEGORIES, getSubcategories)
}

export function* watchGetVarieties() {
  yield takeEvery(GET_VARIETIES, getVarieties)
}

export function* watchAddQualityRebateSchedule() {
  yield takeEvery(ADD_QUALITY_REBATE_SCHEDULE, addQualityRebateSchedule)
}

function* qualityRebateSaga() {
  yield all([
    fork(watchGetCategories),
    fork(watchGetSubcategories),
    fork(watchGetVarieties),
    fork(watchAddQualityRebateSchedule),
  ])
}

export default qualityRebateSaga
