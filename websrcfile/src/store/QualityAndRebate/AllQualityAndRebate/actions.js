import {
  GET_ALL_QUALITY_REBATE_SCHEDULES,
  GET_ALL_QUALITY_REBATE_SCHEDULES_SUCCESSFUL,
  GET_ALL_QUALITY_REBATE_SCHEDULES_FAILED,
  DELETE_QUALITY_REBATE_SCHEDULE,
  DELETE_QUALITY_REBATE_SCHEDULE_SUCCESSFUL,
  DELETE_QUALITY_REBATE_SCHEDULE_FAILED,
  CLEAR_ALL_QUALITY_REBATE_STATE,
} from "./actionTypes"

// Get All Quality Rebate Schedules
export const getAllQualityRebateSchedules = () => {
  return {
    type: GET_ALL_QUALITY_REBATE_SCHEDULES,
  }
}

export const getAllQualityRebateSchedulesSuccessful = schedules => {
  return {
    type: GET_ALL_QUALITY_REBATE_SCHEDULES_SUCCESSFUL,
    payload: schedules,
  }
}

export const getAllQualityRebateSchedulesFailed = error => {
  return {
    type: GET_ALL_QUALITY_REBATE_SCHEDULES_FAILED,
    payload: error,
  }
}

// Delete Quality Rebate Schedule
export const deleteQualityRebateSchedule = (scheduleId, filePath = null) => {
  return {
    type: DELETE_QUALITY_REBATE_SCHEDULE,
    payload: { scheduleId, filePath },
  }
}

export const deleteQualityRebateScheduleSuccessful = scheduleId => {
  return {
    type: DELETE_QUALITY_REBATE_SCHEDULE_SUCCESSFUL,
    payload: scheduleId,
  }
}

export const deleteQualityRebateScheduleFailed = error => {
  return {
    type: DELETE_QUALITY_REBATE_SCHEDULE_FAILED,
    payload: error,
  }
}

// Clear State
export const clearAllQualityRebateState = () => {
  return {
    type: CLEAR_ALL_QUALITY_REBATE_STATE,
  }
}
