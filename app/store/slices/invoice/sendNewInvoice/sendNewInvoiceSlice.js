import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  contracts: [],
  loading: false,
  error: null,
  searchParams: {},
};

const sendNewInvoiceSlice = createSlice({
  name: 'sendNewInvoice',
  initialState,
  reducers: {
    // Search Contracts
    searchContractsRequest: (state, action) => {
      state.loading = true;
      state.error = null;
      state.searchParams = action.payload;
    },
    searchContractsSuccess: (state, action) => {
      state.loading = false;
      state.contracts = action.payload;
      state.error = null;
    },
    searchContractsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Clear Search Results
    clearSearchResults: (state) => {
      state.contracts = [];
      state.error = null;
      state.searchParams = {};
    },
    
    // Reset State
    resetSendNewInvoice: () => initialState,
  },
});

export const {
  searchContractsRequest,
  searchContractsSuccess,
  searchContractsFailure,
  clearSearchResults,
  resetSendNewInvoice,
} = sendNewInvoiceSlice.actions;

export default sendNewInvoiceSlice.reducer;
