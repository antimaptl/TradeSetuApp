import * as actionTypes from "./actionTypes";

// Search Transporter Actions
export const getTransporterSearch = (query) => ({
  type: actionTypes.GET_TRANSPORTER_SEARCH,
  payload: query,
});

export const getTransporterSearchSuccess = (transporters) => ({
  type: actionTypes.GET_TRANSPORTER_SEARCH_SUCCESS,
  payload: transporters,
});

export const getTransporterSearchFail = (error) => ({
  type: actionTypes.GET_TRANSPORTER_SEARCH_FAIL,
  payload: error,
});

// Add Transporter Actions
export const addTransporter = (transporterData) => ({
  type: actionTypes.ADD_TRANSPORTER,
  payload: transporterData,
});

export const addTransporterSuccess = (transporter) => ({
  type: actionTypes.ADD_TRANSPORTER_SUCCESS,
  payload: transporter,
});

export const addTransporterFail = (error) => ({
  type: actionTypes.ADD_TRANSPORTER_FAIL,
  payload: error,
});

// Get All Transporters Actions
export const getAllTransporters = () => ({
  type: actionTypes.GET_ALL_TRANSPORTERS,
});

export const getAllTransportersSuccess = (transporters) => ({
  type: actionTypes.GET_ALL_TRANSPORTERS_SUCCESS,
  payload: transporters,
});

export const getAllTransportersFail = (error) => ({
  type: actionTypes.GET_ALL_TRANSPORTERS_FAIL,
  payload: error,
});

// Get Transporter By ID Actions
export const getTransporterById = (id) => ({
  type: actionTypes.GET_TRANSPORTER_BY_ID,
  payload: id,
});

export const getTransporterByIdSuccess = (transporter) => ({
  type: actionTypes.GET_TRANSPORTER_BY_ID_SUCCESS,
  payload: transporter,
});

export const getTransporterByIdFail = (error) => ({
  type: actionTypes.GET_TRANSPORTER_BY_ID_FAIL,
  payload: error,
});

// Update Transporter Status Actions
export const updateTransporterStatus = (id, status) => ({
  type: actionTypes.UPDATE_TRANSPORTER_STATUS,
  payload: { id, status },
});

export const updateTransporterStatusSuccess = (transporter) => ({
  type: actionTypes.UPDATE_TRANSPORTER_STATUS_SUCCESS,
  payload: transporter,
});

export const updateTransporterStatusFail = (error) => ({
  type: actionTypes.UPDATE_TRANSPORTER_STATUS_FAIL,
  payload: error,
});

// Clear State Action
export const clearTransporterState = () => ({
  type: actionTypes.CLEAR_TRANSPORTER_STATE,
});
