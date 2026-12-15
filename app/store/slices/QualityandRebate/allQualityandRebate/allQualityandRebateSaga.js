import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getAllSchedulesRequest,
  getAllSchedulesSuccess,
  getAllSchedulesFailure,
  updateScheduleRequest,
  updateScheduleSuccess,
  updateScheduleFailure,
  deleteScheduleRequest,
  deleteScheduleSuccess,
  deleteScheduleFailure,
} from './allQualityandRebateSlice';
import {
  getAllQualityRebateSchedulesApi,
  updateQualityRebateScheduleApi,
  deleteQualityRebateScheduleApi,
} from '../../../../services/api/QualityandRebate/allQualityandRebate';

/**
 * Get All Schedules Saga
 * Handles fetching all quality rebate schedules
 */
function* getAllSchedulesSaga() {
  try {
    const response = yield call(getAllQualityRebateSchedulesApi);
    
    console.log('Get All Schedules API Response:', JSON.stringify(response.data, null, 2));
    
    let schedules = [];
    if (response.data) {
      if (Array.isArray(response.data.schedules)) {
        schedules = response.data.schedules;
      } else if (Array.isArray(response.data)) {
        schedules = response.data;
      }
    }

    yield put(getAllSchedulesSuccess(schedules));
  } catch (error) {
    console.error('Get All Schedules API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch schedules';
    yield put(getAllSchedulesFailure(errorMessage));
  }
}

/**
 * Update Schedule Saga
 * Handles updating a quality rebate schedule
 */
function* updateScheduleSaga(action) {
  try {
    const { id, data } = action.payload;
    const response = yield call(updateQualityRebateScheduleApi, id, data);
    
    console.log('Update Schedule API Response:', JSON.stringify(response.data, null, 2));
    
    const updatedSchedule = response.data.schedule || response.data;

    yield put(updateScheduleSuccess(updatedSchedule));
  } catch (error) {
    console.error('Update Schedule API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update schedule';
    yield put(updateScheduleFailure(errorMessage));
  }
}

/**
 * Delete Schedule Saga
 * Handles deleting a quality rebate schedule
 */
function* deleteScheduleSaga(action) {
  try {
    const scheduleId = action.payload;
    const response = yield call(deleteQualityRebateScheduleApi, scheduleId);
    
    console.log('Delete Schedule API Response:', JSON.stringify(response.data || response, null, 2));
    console.log('Delete Schedule Success ID:', scheduleId);

    yield put(deleteScheduleSuccess(scheduleId));
  } catch (error) {
    console.error('Delete Schedule API Error:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete schedule';
    yield put(deleteScheduleFailure(errorMessage));
  }
}

/**
 * Root All Quality and Rebate Saga
 */
export default function* allQualityandRebateRootSaga() {
  yield takeLatest(getAllSchedulesRequest.type, getAllSchedulesSaga);
  yield takeLatest(updateScheduleRequest.type, updateScheduleSaga);
  yield takeLatest(deleteScheduleRequest.type, deleteScheduleSaga);
}
