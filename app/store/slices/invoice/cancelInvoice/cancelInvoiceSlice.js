import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  loading: false,
  error: null,
  success: false,
};

const cancelInvoiceSlice = createSlice({
  name: 'cancelInvoice',
  initialState,
  reducers: {
    // Cancel invoice
    cancelInvoiceRequest: (state, action) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    cancelInvoiceSuccess: (state, action) => {
      state.loading = false;
      state.success = true;
      state.error = null;
    },
    cancelInvoiceFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.success = false;
    },
    
    // Reset state
    resetCancelInvoice: () => initialState,
  },
});

export const {
  cancelInvoiceRequest,
  cancelInvoiceSuccess,
  cancelInvoiceFailure,
  resetCancelInvoice,
} = cancelInvoiceSlice.actions;

export default cancelInvoiceSlice.reducer;
