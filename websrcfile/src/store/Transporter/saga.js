import { call, put, takeEvery } from "redux-saga/effects";
import * as actionTypes from "./actionTypes";
import * as actions from "./actions";
import {
  getTransporterSearchAPI,
  addTransporterAPI,
  getAllTransportersAPI,
  getTransporterByIdAPI,
  updateTransporterStatusAPI,
} from "../../helpers/fakebackend_helper";

// Search Transporter Saga
function* getTransporterSearch({ payload: query }) {
  try {
    console.log('🔄 Saga: Searching transporter with query:', query);
    const response = yield call(getTransporterSearchAPI, query);
    console.log('✅ Saga: Search response:', response);
    
    // Handle different response formats
    let results = response;
    if (response && response.data) {
      results = response.data;
    }
    if (response && response.companies) {
      results = response.companies;
    }
    if (response && response.results) {
      results = response.results;
    }
    
    // Ensure results is an array
    const finalResults = Array.isArray(results) ? results : (results ? [results] : []);
    console.log('📦 Final results to store:', finalResults);
    
    yield put(actions.getTransporterSearchSuccess(finalResults));
  } catch (error) {
    console.error('❌ Saga: Search error:', error);
    yield put(actions.getTransporterSearchFail(error.response?.data?.message || error.message || "Failed to search transporters"));
  }
}

// Add Transporter Saga
function* addTransporter({ payload: transporterData }) {
  try {
    const response = yield call(addTransporterAPI, transporterData);
    yield put(actions.addTransporterSuccess(response));
  } catch (error) {
    yield put(actions.addTransporterFail(error.response?.data?.message || error.message || "Failed to add transporter"));
  }
}

// Get All Transporters Saga
function* getAllTransporters() {
  try {
    const response = yield call(getAllTransportersAPI);
    yield put(actions.getAllTransportersSuccess(response));
  } catch (error) {
    yield put(actions.getAllTransportersFail(error.response?.data?.message || error.message || "Failed to fetch transporters"));
  }
}

// Get Transporter By ID Saga
function* getTransporterById({ payload: id }) {
  try {
    const response = yield call(getTransporterByIdAPI, id);
    yield put(actions.getTransporterByIdSuccess(response));
  } catch (error) {
    yield put(actions.getTransporterByIdFail(error.response?.data?.message || error.message || "Failed to fetch transporter"));
  }
}

// Update Transporter Status Saga
function* updateTransporterStatus({ payload: { id, status } }) {
  try {
    const response = yield call(updateTransporterStatusAPI, id, status);
    yield put(actions.updateTransporterStatusSuccess(response));
  } catch (error) {
    yield put(actions.updateTransporterStatusFail(error.response?.data?.message || error.message || "Failed to update transporter status"));
  }
}

// Watcher Saga
function* transporterSaga() {
  yield takeEvery(actionTypes.GET_TRANSPORTER_SEARCH, getTransporterSearch);
  yield takeEvery(actionTypes.ADD_TRANSPORTER, addTransporter);
  yield takeEvery(actionTypes.GET_ALL_TRANSPORTERS, getAllTransporters);
  yield takeEvery(actionTypes.GET_TRANSPORTER_BY_ID, getTransporterById);
  yield takeEvery(actionTypes.UPDATE_TRANSPORTER_STATUS, updateTransporterStatus);
}

export default transporterSaga;
