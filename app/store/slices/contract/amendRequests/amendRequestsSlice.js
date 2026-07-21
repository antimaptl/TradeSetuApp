import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    amendRequests: [],
    isLoading: false,
    error: null,
};

const amendRequestsSlice = createSlice({
    name: 'amendRequests',
    initialState,
    reducers: {
        getAmendRequestsRequest: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        getAmendRequestsSuccess: (state, action) => {
            state.isLoading = false;
            state.amendRequests = action.payload;
            state.error = null;
        },
        getAmendRequestsFailure: (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        },
        resetAmendRequests: (state) => {
            state.amendRequests = [];
            state.isLoading = false;
            state.error = null;
        },
    },
});

export const {
    getAmendRequestsRequest,
    getAmendRequestsSuccess,
    getAmendRequestsFailure,
    resetAmendRequests,
} = amendRequestsSlice.actions;

export default amendRequestsSlice.reducer;
