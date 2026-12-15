import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  contract: null,
  loading: false,
  error: null,
};

const sendNewInvoiceDetailsSlice = createSlice({
  name: 'sendNewInvoiceDetails',
  initialState,
  reducers: {
    // Get contract details with invoices
    getContractDetailsWithInvoicesRequest: (state, action) => {
      state.loading = true;
      state.error = null;
    },
    getContractDetailsWithInvoicesSuccess: (state, action) => {
      state.loading = false;
      state.contract = action.payload;
      state.error = null;
    },
    getContractDetailsWithInvoicesFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Reset state
    resetSendNewInvoiceDetails: () => initialState,
  },
});

export const {
  getContractDetailsWithInvoicesRequest,
  getContractDetailsWithInvoicesSuccess,
  getContractDetailsWithInvoicesFailure,
  resetSendNewInvoiceDetails,
} = sendNewInvoiceDetailsSlice.actions;

export default sendNewInvoiceDetailsSlice.reducer;
