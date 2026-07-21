import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isSubmitting: false,
    submitSuccess: false,
    submitError: null,
    settlementResponse: null,
    // List fetching state
    requests: [],
    isLoadingRequests: false,
    requestsError: null,
    // Respond (Accept/Counter) state
    isResponding: false,
    respondSuccess: false,
    respondError: null,
    // Cancel state
    isCancelling: false,
    cancelSuccess: false,
    cancelError: null,
};

const contractSettlementSlice = createSlice({
    name: 'contractSettlement',
    initialState,
    reducers: {
        proposeSettlementRequest: (state) => {
            state.isSubmitting = true;
            state.submitError = null;
            state.submitSuccess = false;
        },
        proposeSettlementSuccess: (state, action) => {
            state.isSubmitting = false;
            state.settlementResponse = action.payload;
            state.submitSuccess = true;
            state.submitError = null;
        },
        proposeSettlementFailure: (state, action) => {
            state.isSubmitting = false;
            state.submitError = action.payload;
            state.submitSuccess = false;
        },
        resetProposeSettlement: (state) => {
            state.isSubmitting = false;
            state.submitSuccess = false;
            state.submitError = null;
            state.settlementResponse = null;
        },
        // Fetch settlement requests list
        getSettlementRequestsRequest: (state) => {
            state.isLoadingRequests = true;
            state.requestsError = null;
        },
        getSettlementRequestsSuccess: (state, action) => {
            state.isLoadingRequests = false;
            state.requests = action.payload;
            state.requestsError = null;
        },
        getSettlementRequestsFailure: (state, action) => {
            state.isLoadingRequests = false;
            state.requestsError = action.payload;
        },
        // Respond (Accept/Counter)
        respondSettlementRequest: (state) => {
            state.isResponding = true;
            state.respondSuccess = false;
            state.respondError = null;
        },
        respondSettlementSuccess: (state) => {
            state.isResponding = false;
            state.respondSuccess = true;
            state.respondError = null;
        },
        respondSettlementFailure: (state, action) => {
            state.isResponding = false;
            state.respondSuccess = false;
            state.respondError = action.payload;
        },
        // Cancel
        cancelSettlementRequest: (state) => {
            state.isCancelling = true;
            state.cancelSuccess = false;
            state.cancelError = null;
        },
        cancelSettlementSuccess: (state) => {
            state.isCancelling = false;
            state.cancelSuccess = true;
            state.cancelError = null;
        },
        cancelSettlementFailure: (state, action) => {
            state.isCancelling = false;
            state.cancelSuccess = false;
            state.cancelError = action.payload;
        },
        // Reset statuses
        resetRespondCancelStatus: (state) => {
            state.isResponding = false;
            state.respondSuccess = false;
            state.respondError = null;
            state.isCancelling = false;
            state.cancelSuccess = false;
            state.cancelError = null;
        },
    },
});

export const {
    proposeSettlementRequest,
    proposeSettlementSuccess,
    proposeSettlementFailure,
    resetProposeSettlement,
    getSettlementRequestsRequest,
    getSettlementRequestsSuccess,
    getSettlementRequestsFailure,
    respondSettlementRequest,
    respondSettlementSuccess,
    respondSettlementFailure,
    cancelSettlementRequest,
    cancelSettlementSuccess,
    cancelSettlementFailure,
    resetRespondCancelStatus,
} = contractSettlementSlice.actions;

export default contractSettlementSlice.reducer;
