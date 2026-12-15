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

const initialState = {
  biltyData: null,
  loading: false,
  error: null,
  contractBilties: {},   // keyed by contract_id
  contractBiltyLoading: false,
  contractBiltyError: null,
  downloadLoading: false,
  downloadError: null,
  downloadSuccess: false,
};

const biltyReducer = (state = initialState, action) => {
  switch (action.type) {
    case GET_BILTY_BY_LOADING:
      return {
        ...state,
        loading: true,
        error: null,
        biltyData: null,
      };

    case GET_BILTY_BY_LOADING_SUCCESS:
      return {
        ...state,
        loading: false,
        biltyData: action.payload,
        error: null,
      };

    case GET_BILTY_BY_LOADING_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload,
        biltyData: null,
      };

    case GET_BILTY_BY_CONTRACT:
      return { ...state, contractBiltyLoading: true, contractBiltyError: null };

    case GET_BILTY_BY_CONTRACT_SUCCESS:
      return {
        ...state,
        contractBiltyLoading: false,
        contractBilties: {
          ...state.contractBilties,
          [action.payload.contract_id]: action.payload,
        },
      };

    case GET_BILTY_BY_CONTRACT_FAIL:
      return { ...state, contractBiltyLoading: false, contractBiltyError: action.payload };

    case DOWNLOAD_BILTY_PDF:
      return {
        ...state,
        downloadLoading: true,
        downloadError: null,
        downloadSuccess: false,
      };

    case DOWNLOAD_BILTY_PDF_SUCCESS:
      return {
        ...state,
        downloadLoading: false,
        downloadSuccess: true,
        downloadError: null,
      };

    case DOWNLOAD_BILTY_PDF_FAIL:
      return {
        ...state,
        downloadLoading: false,
        downloadError: action.payload,
        downloadSuccess: false,
      };

    case CLEAR_BILTY_STATE:
      return initialState;

    default:
      return state;
  }
};

export default biltyReducer;
