import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  parties: [],
  isLoading: false,
  error: null,
  
  // Update state
  isUpdating: false,
  updateError: null,
  updateSuccess: false,
  
  // Delete state
  isDeleting: false,
  deleteError: null,
  deleteSuccess: false,
};

const allPartySlice = createSlice({
  name: 'allParty',
  initialState,
  reducers: {
    // Get all parties
    getAllPartiesRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    getAllPartiesSuccess: (state, action) => {
      state.isLoading = false;
      state.parties = action.payload;
      state.error = null;
    },
    getAllPartiesFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Update party
    updatePartyRequest: (state) => {
      state.isUpdating = true;
      state.updateError = null;
      state.updateSuccess = false;
    },
    updatePartySuccess: (state, action) => {
      state.isUpdating = false;
      state.updateSuccess = true;
      state.updateError = null;
      // Update the party in the list
      const index = state.parties.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.parties[index] = action.payload;
      }
    },
    updatePartyFailure: (state, action) => {
      state.isUpdating = false;
      state.updateError = action.payload;
      state.updateSuccess = false;
    },

    // Delete party
    deletePartyRequest: (state) => {
      state.isDeleting = true;
      state.deleteError = null;
      state.deleteSuccess = false;
    },
    deletePartySuccess: (state, action) => {
      state.isDeleting = false;
      state.deleteSuccess = true;
      state.deleteError = null;
      // Remove the party from the list
      state.parties = state.parties.filter(p => p.id !== action.payload);
    },
     deletePartyFailure: (state, action) => {
      state.isDeleting = false;
      state.deleteError = action.payload;
      state.deleteSuccess = false;
    },

    // Approve party
    approvePartyRequest: (state) => {
      state.isUpdating = true;
      state.updateError = null;
      state.updateSuccess = false;
    },
    approvePartySuccess: (state, action) => {
      state.isUpdating = false;
      state.updateSuccess = true;
      state.updateError = null;
      // Update the party in the list
      const index = state.parties.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.parties[index] = action.payload;
      }
    },
    approvePartyFailure: (state, action) => {
      state.isUpdating = false;
      state.updateError = action.payload;
      state.updateSuccess = false;
    },

    // Reject party
    rejectPartyRequest: (state) => {
      state.isUpdating = true;
      state.updateError = null;
      state.updateSuccess = false;
    },
    rejectPartySuccess: (state, action) => {
      state.isUpdating = false;
      state.updateSuccess = true;
      state.updateError = null;
      // Update the party in the list
      const index = state.parties.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.parties[index] = action.payload;
      }
    },
    rejectPartyFailure: (state, action) => {
      state.isUpdating = false;
      state.updateError = action.payload;
      state.updateSuccess = false;
    },

    // Reset states
    resetUpdateParty: (state) => {
      state.isUpdating = false;
      state.updateError = null;
      state.updateSuccess = false;
    },
    resetDeleteParty: (state) => {
      state.isDeleting = false;
      state.deleteError = null;
      state.deleteSuccess = false;
    },
  },
});

export const {
  getAllPartiesRequest,
  getAllPartiesSuccess,
  getAllPartiesFailure,
  updatePartyRequest,
  updatePartySuccess,
  updatePartyFailure,
  deletePartyRequest,
  deletePartySuccess,
  deletePartyFailure,
  approvePartyRequest,
  approvePartySuccess,
  approvePartyFailure,
  rejectPartyRequest,
  rejectPartySuccess,
  rejectPartyFailure,
  resetUpdateParty,
  resetDeleteParty,
} = allPartySlice.actions;

export default allPartySlice.reducer;
