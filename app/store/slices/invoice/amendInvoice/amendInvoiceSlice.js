import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    loading: false,
    error: null,
    success: false,
    amendedInvoice: null,
};

const amendInvoiceSlice = createSlice({
    name: 'amendInvoice',
    initialState,
    reducers: {
        amendInvoiceRequest: (state, action) => {
            state.loading = true;
            state.error = null;
            state.success = false;
        },
        amendInvoiceSuccess: (state, action) => {
            state.loading = false;
            state.success = true;
            state.amendedInvoice = action.payload;
            state.error = null;
        },
        amendInvoiceFailure: (state, action) => {
            state.loading = false;
            state.error = action.payload;
            state.success = false;
        },
        resetAmendInvoice: (state) => {
            state.loading = false;
            state.error = null;
            state.success = false;
            state.amendedInvoice = null;
        },
    },
});

export const {
    amendInvoiceRequest,
    amendInvoiceSuccess,
    amendInvoiceFailure,
    resetAmendInvoice,
} = amendInvoiceSlice.actions;

export default amendInvoiceSlice.reducer;
