import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  contracts: [],
  isLoading: false,
  error: null,
  
  contractsForLoading: [],
  isLoadingForLoading: false,
  errorForLoading: null,
  
  // Update state
  isUpdating: false,
  updateError: null,
  updateSuccess: false,
  
  // Delete state
  isDeleting: false,
  deleteError: null,
  deleteSuccess: false,
  
  // Cancel state
  isCancelling: false,
  cancelError: null,
  cancelSuccess: false,
};

const allContractSlice = createSlice({
  name: 'allContract',
  initialState,
  reducers: {
    // Get all contracts
    getAllContractsRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    getAllContractsSuccess: (state, action) => {
      state.isLoading = false;
      state.contracts = action.payload;
      state.error = null;
    },
    getAllContractsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Get all contracts for loading
    getContractsForLoadingRequest: (state) => {
      state.isLoadingForLoading = true;
      state.errorForLoading = null;
    },
    getContractsForLoadingSuccess: (state, action) => {
      state.isLoadingForLoading = false;
      state.contractsForLoading = action.payload;
      state.errorForLoading = null;
    },
    getContractsForLoadingFailure: (state, action) => {
      state.isLoadingForLoading = false;
      state.errorForLoading = action.payload;
    },

    // Update contract
    updateContractRequest: (state) => {
      state.isUpdating = true;
      state.updateError = null;
      state.updateSuccess = false;
    },
    updateContractSuccess: (state, action) => {
      state.isUpdating = false;
      state.updateSuccess = true;
      state.updateError = null;
      // Update the contract in the list
      const index = state.contracts.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.contracts[index] = action.payload;
      }
    },
    updateContractFailure: (state, action) => {
      state.isUpdating = false;
      state.updateError = action.payload;
      state.updateSuccess = false;
    },

    // Delete contract
    deleteContractRequest: (state) => {
      state.isDeleting = true;
      state.deleteError = null;
      state.deleteSuccess = false;
    },
    deleteContractSuccess: (state, action) => {
      state.isDeleting = false;
      state.deleteSuccess = true;
      state.deleteError = null;
      // Remove the contract from the list
      state.contracts = state.contracts.filter(c => c.id !== action.payload);
    },
    deleteContractFailure: (state, action) => {
      state.isDeleting = false;
      state.deleteError = action.payload;
      state.deleteSuccess = false;
    },

    // Cancel contract
    cancelContractRequest: (state) => {
      state.isCancelling = true;
      state.cancelError = null;
      state.cancelSuccess = false;
    },
    cancelContractSuccess: (state, action) => {
      state.isCancelling = false;
      state.cancelSuccess = true;
      state.cancelError = null;
      // Update contract status in the list
      const index = state.contracts.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.contracts[index] = action.payload;
      }
    },
    cancelContractFailure: (state, action) => {
      state.isCancelling = false;
      state.cancelError = action.payload;
      state.cancelSuccess = false;
    },

    // Reset states
    resetUpdateContract: (state) => {
      state.isUpdating = false;
      state.updateError = null;
      state.updateSuccess = false;
    },
    resetDeleteContract: (state) => {
      state.isDeleting = false;
      state.deleteError = null;
      state.deleteSuccess = false;
    },
    resetCancelContract: (state) => {
      state.isCancelling = false;
      state.cancelError = null;
      state.cancelSuccess = false;
    },
  },
});

export const {
  getAllContractsRequest,
  getAllContractsSuccess,
  getAllContractsFailure,
  getContractsForLoadingRequest,
  getContractsForLoadingSuccess,
  getContractsForLoadingFailure,
  updateContractRequest,
  updateContractSuccess,
  updateContractFailure,
  deleteContractRequest,
  deleteContractSuccess,
  deleteContractFailure,
  cancelContractRequest,
  cancelContractSuccess,
  cancelContractFailure,
  resetUpdateContract,
  resetDeleteContract,
  resetCancelContract,
} = allContractSlice.actions;

export default allContractSlice.reducer;
