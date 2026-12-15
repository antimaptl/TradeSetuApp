import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  contract: null,
  isLoading: false,
  error: null,
  myRole: null,
  myRoleLoading: false,
  myRoleError: null,
};

const contractDetailsSlice = createSlice({
  name: 'contractDetails',
  initialState,
  reducers: {
    // Get contract details
    getContractDetailsRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    getContractDetailsSuccess: (state, action) => {
      state.isLoading = false;
      state.contract = action.payload;
      state.error = null;
    },
    getContractDetailsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Get contract my role
    getContractMyRoleRequest: (state) => {
      state.myRoleLoading = true;
      state.myRoleError = null;
    },
    getContractMyRoleSuccess: (state, action) => {
      state.myRoleLoading = false;
      state.myRole = action.payload;
      state.myRoleError = null;
    },
    getContractMyRoleFailure: (state, action) => {
      state.myRoleLoading = false;
      state.myRoleError = action.payload;
    },

    // Reset contract details
    resetContractDetails: (state) => {
      state.contract = null;
      state.isLoading = false;
      state.error = null;
      state.myRole = null;
      state.myRoleLoading = false;
      state.myRoleError = null;
    },
  },
});

export const {
  getContractDetailsRequest,
  getContractDetailsSuccess,
  getContractDetailsFailure,
  getContractMyRoleRequest,
  getContractMyRoleSuccess,
  getContractMyRoleFailure,
  resetContractDetails,
} = contractDetailsSlice.actions;

export default contractDetailsSlice.reducer;
