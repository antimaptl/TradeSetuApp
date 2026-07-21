import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Search State
  searchResults: [],
  isSearching: false,
  searchError: null,

  // Add Transporter State
  isAdding: false,
  addError: null,
  addSuccess: false,

  // All Transporters State
  transportersList: [],
  isFetchingTransporters: false,
  fetchTransportersError: null,
};

const transporterSlice = createSlice({
  name: 'transporter',
  initialState,
  reducers: {
    // Search Actions
    searchTransporterRequest: (state) => {
      state.isSearching = true;
      state.searchError = null;
    },
    searchTransporterSuccess: (state, action) => {
      state.isSearching = false;
      state.searchResults = action.payload;
    },
    searchTransporterFailure: (state, action) => {
      state.isSearching = false;
      state.searchError = action.payload;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchError = null;
    },

    // Add Actions
    addTransporterRequest: (state) => {
      state.isAdding = true;
      state.addError = null;
      state.addSuccess = false;
    },
    addTransporterSuccess: (state) => {
      state.isAdding = false;
      state.addSuccess = true;
    },
    addTransporterFailure: (state, action) => {
      state.isAdding = false;
      state.addError = action.payload;
    },
    resetAddState: (state) => {
      state.isAdding = false;
      state.addError = null;
      state.addSuccess = false;
    },

    // Get All Actions
    getTransportersRequest: (state) => {
      state.isFetchingTransporters = true;
      state.fetchTransportersError = null;
    },
    getTransportersSuccess: (state, action) => {
      state.isFetchingTransporters = false;
      state.transportersList = action.payload;
    },
    getTransportersFailure: (state, action) => {
      state.isFetchingTransporters = false;
      state.fetchTransportersError = action.payload;
    }
  },
});

export const {
  searchTransporterRequest,
  searchTransporterSuccess,
  searchTransporterFailure,
  clearSearchResults,
  addTransporterRequest,
  addTransporterSuccess,
  addTransporterFailure,
  resetAddState,
  getTransportersRequest,
  getTransportersSuccess,
  getTransportersFailure
} = transporterSlice.actions;

export default transporterSlice.reducer;
