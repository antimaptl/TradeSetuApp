import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isCancelling: false,
    cancelSuccess: false,
    cancelError: null,
    cancelledContract: null,
};

const cancelContractSlice = createSlice({
    name: 'cancelContract',
    initialState,
    reducers: {
        cancelContractRequest: (state) => {
            state.isCancelling = true;
            state.cancelError = null;
            state.cancelSuccess = false;
        },
        cancelContractSuccess: (state, action) => {
            state.isCancelling = false;
            state.cancelledContract = action.payload;
            state.cancelSuccess = true;
            state.cancelError = null;
        },
        cancelContractFailure: (state, action) => {
            state.isCancelling = false;
            state.cancelError = action.payload;
            state.cancelSuccess = false;
        },
        resetCancelContract: (state) => {
            state.isCancelling = false;
            state.cancelSuccess = false;
            state.cancelError = null;
            state.cancelledContract = null;
        },
    },
});

export const {
    cancelContractRequest,
    cancelContractSuccess,
    cancelContractFailure,
    resetCancelContract,
} = cancelContractSlice.actions;

export default cancelContractSlice.reducer;
