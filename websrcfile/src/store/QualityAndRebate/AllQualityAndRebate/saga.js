import { takeEvery, fork, put, all, call } from "redux-saga/effects"

import { 
  GET_ALL_QUALITY_REBATE_SCHEDULES,
  DELETE_QUALITY_REBATE_SCHEDULE,
} from "./actionTypes"

import { 
  getAllQualityRebateSchedulesSuccessful,
  getAllQualityRebateSchedulesFailed,
  deleteQualityRebateScheduleSuccessful,
  deleteQualityRebateScheduleFailed,
} from "./actions"

import {
  getJwtAllQualityRebateSchedules,
  deleteJwtQualityRebateSchedule,
  deleteJwtUploadFile,
} from "../../../helpers/fakebackend_helper"

// Get All Quality Rebate Schedules
function* getAllQualityRebateSchedules() {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtAllQualityRebateSchedules)
      yield put(getAllQualityRebateSchedulesSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(getAllQualityRebateSchedulesFailed(errMsg))
  }
}

// Delete Quality Rebate Schedule
function* deleteQualityRebateSchedule({ payload: { scheduleId, filePath } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      yield call(deleteJwtQualityRebateSchedule, scheduleId)
      // If the schedule had an uploaded file, delete it from S3 storage too
      if (filePath) {
        yield call(deleteJwtUploadFile, { key: filePath })
      }
      yield put(deleteQualityRebateScheduleSuccessful(scheduleId))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(deleteQualityRebateScheduleFailed(errMsg))
  }
}

export function* watchGetAllQualityRebateSchedules() {
  yield takeEvery(GET_ALL_QUALITY_REBATE_SCHEDULES, getAllQualityRebateSchedules)
}

export function* watchDeleteQualityRebateSchedule() {
  yield takeEvery(DELETE_QUALITY_REBATE_SCHEDULE, deleteQualityRebateSchedule)
}

function* allQualityRebateSchedulesSaga() {
  yield all([
    fork(watchGetAllQualityRebateSchedules),
    fork(watchDeleteQualityRebateSchedule),
  ])
}

export default allQualityRebateSchedulesSaga
