import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    cancelRequests: [],
    isLoading: false,
    error: null,
};

const cancelRequestsSlice = createSlice({
    name: 'cancelRequests',
    initialState,
    reducers: {
        getCancelRequestsRequest: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        getCancelRequestsSuccess: (state, action) => {
            state.isLoading = false;
            state.cancelRequests = action.payload;
            state.error = null;
        },
        getCancelRequestsFailure: (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        },
        resetCancelRequests: (state) => {
            state.cancelRequests = [];
            state.isLoading = false;
            state.error = null;
        },
    },
});

export const {
    getCancelRequestsRequest,
    getCancelRequestsSuccess,
    getCancelRequestsFailure,
    resetCancelRequests,
} = cancelRequestsSlice.actions;

export default cancelRequestsSlice.reducer;
