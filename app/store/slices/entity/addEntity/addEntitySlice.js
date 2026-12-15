import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  entity: null,
  isLoading: false,
  error: null,
  success: false,
};

const addEntitySlice = createSlice({
  name: 'addEntity',
  initialState,
  reducers: {
    // Add Entity Actions
    addEntityRequest: (state, action) => {
      state.isLoading = true;
      state.error = null;
      state.success = false;
      state.entity = null;
    },
    addEntitySuccess: (state, action) => {
      state.isLoading = false;
      state.entity = action.payload;
      state.success = true;
      state.error = null;
    },
    addEntityFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
      state.success = false;
    },

    // Clear Error
    clearAddEntityError: (state) => {
      state.error = null;
    },

    // Reset Add Entity State
    resetAddEntity: (state) => {
      state.entity = null;
      state.isLoading = false;
      state.error = null;
      state.success = false;
    },
  },
});

export const {
  addEntityRequest,
  addEntitySuccess,
  addEntityFailure,
  clearAddEntityError,
  resetAddEntity,
} = addEntitySlice.actions;

export default addEntitySlice.reducer;
