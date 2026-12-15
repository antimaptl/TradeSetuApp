import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  loading: false,
  error: null,
  success: false,
  invoiceData: null,
};

const sendInvoiceSlice = createSlice({
  name: 'sendInvoice',
  initialState,
  reducers: {
    sendInvoiceRequest: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    sendInvoiceSuccess: (state, action) => {
      state.loading = false;
      state.success = true;
      state.invoiceData = action.payload;
      state.error = null;
    },
    sendInvoiceFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.success = false;
    },
    resetSendInvoice: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.invoiceData = null;
    },
  },
});

export const {
  sendInvoiceRequest,
  sendInvoiceSuccess,
  sendInvoiceFailure,
  resetSendInvoice,
} = sendInvoiceSlice.actions;

export default sendInvoiceSlice.reducer;
