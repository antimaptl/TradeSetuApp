import * as actionTypes from "./actionTypes";

const initialState = {
  searchResults: [],
  transporters: [],
  selectedTransporter: null,
  loading: false,
  error: null,
  addLoading: false,
  addError: null,
  addSuccess: false,
  updateLoading: false,
  updateError: null,
  updateSuccess: false,
};

const Transporter = (state = initialState, action) => {
  switch (action.type) {
    // Search Transporter
    case actionTypes.GET_TRANSPORTER_SEARCH:
      return {
        ...state,
        loading: true,
        error: null,
        searchResults: [],
      };

    case actionTypes.GET_TRANSPORTER_SEARCH_SUCCESS:
      return {
        ...state,
        loading: false,
        searchResults: action.payload,
        error: null,
      };

    case actionTypes.GET_TRANSPORTER_SEARCH_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload,
        searchResults: [],
      };

    // Add Transporter
    case actionTypes.ADD_TRANSPORTER:
      return {
        ...state,
        addLoading: true,
        addError: null,
        addSuccess: false,
      };

    case actionTypes.ADD_TRANSPORTER_SUCCESS:
      return {
        ...state,
        addLoading: false,
        addSuccess: true,
        addError: null,
        transporters: [action.payload, ...state.transporters],
      };

    case actionTypes.ADD_TRANSPORTER_FAIL:
      return {
        ...state,
        addLoading: false,
        addError: action.payload,
        addSuccess: false,
      };

    // Get All Transporters
    case actionTypes.GET_ALL_TRANSPORTERS:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case actionTypes.GET_ALL_TRANSPORTERS_SUCCESS:
      return {
        ...state,
        loading: false,
        transporters: action.payload,
        error: null,
      };

    case actionTypes.GET_ALL_TRANSPORTERS_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // Get Transporter By ID
    case actionTypes.GET_TRANSPORTER_BY_ID:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case actionTypes.GET_TRANSPORTER_BY_ID_SUCCESS:
      return {
        ...state,
        loading: false,
        selectedTransporter: action.payload,
        error: null,
      };

    case actionTypes.GET_TRANSPORTER_BY_ID_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // Update Transporter Status
    case actionTypes.UPDATE_TRANSPORTER_STATUS:
      return {
        ...state,
        updateLoading: true,
        updateError: null,
        updateSuccess: false,
      };

    case actionTypes.UPDATE_TRANSPORTER_STATUS_SUCCESS:
      return {
        ...state,
        updateLoading: false,
        updateSuccess: true,
        updateError: null,
        transporters: state.transporters.map((transporter) =>
          transporter.id === action.payload.id ? action.payload : transporter
        ),
      };

    case actionTypes.UPDATE_TRANSPORTER_STATUS_FAIL:
      return {
        ...state,
        updateLoading: false,
        updateError: action.payload,
        updateSuccess: false,
      };

    // Clear State
    case actionTypes.CLEAR_TRANSPORTER_STATE:
      return {
        ...initialState,
        transporters: state.transporters, // Keep the transporters list
      };

    default:
      return state;
  }
};

export default Transporter;
