import {
  GET_BILTY_BY_LOADING,
  GET_BILTY_BY_LOADING_SUCCESS,
  GET_BILTY_BY_LOADING_FAIL,
  GET_BILTY_BY_CONTRACT,
  GET_BILTY_BY_CONTRACT_SUCCESS,
  GET_BILTY_BY_CONTRACT_FAIL,
  DOWNLOAD_BILTY_PDF,
  DOWNLOAD_BILTY_PDF_SUCCESS,
  DOWNLOAD_BILTY_PDF_FAIL,
  CLEAR_BILTY_STATE,
} from "./actionTypes";

// Get Bilty by Loading ID
export const getBiltyByLoading = (loadingId) => ({
  type: GET_BILTY_BY_LOADING,
  payload: loadingId,
});

export const getBiltyByLoadingSuccess = (biltyData) => ({
  type: GET_BILTY_BY_LOADING_SUCCESS,
  payload: biltyData,
});

export const getBiltyByLoadingFail = (error) => ({
  type: GET_BILTY_BY_LOADING_FAIL,
  payload: error,
});

// Get Bilties by Contract ID
export const getBiltyByContract = (contractId) => ({
  type: GET_BILTY_BY_CONTRACT,
  payload: contractId,
});

export const getBiltyByContractSuccess = (data) => ({
  type: GET_BILTY_BY_CONTRACT_SUCCESS,
  payload: data,
});

export const getBiltyByContractFail = (error) => ({
  type: GET_BILTY_BY_CONTRACT_FAIL,
  payload: error,
});

// Download Bilty PDF
export const downloadBiltyPDF = (loadingId) => ({
  type: DOWNLOAD_BILTY_PDF,
  payload: loadingId,
});

export const downloadBiltyPDFSuccess = (data) => ({
  type: DOWNLOAD_BILTY_PDF_SUCCESS,
  payload: data,
});

export const downloadBiltyPDFFail = (error) => ({
  type: DOWNLOAD_BILTY_PDF_FAIL,
  payload: error,
});

// Clear Bilty State
export const clearBiltyState = () => ({
  type: CLEAR_BILTY_STATE,
});
