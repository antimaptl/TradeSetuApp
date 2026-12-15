import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  commodity: null,
  isLoading: false,
  error: null,
  success: false,
};

const addCommoditySlice = createSlice({
  name: 'addCommodity',
  initialState,
  reducers: {
    // Add Commodity Actions
    addCommodityRequest: (state, action) => {
      state.isLoading = true;
      state.error = null;
      state.success = false;
      state.commodity = null;
    },
    addCommoditySuccess: (state, action) => {
      state.isLoading = false;
      state.commodity = action.payload;
      state.success = true;
      state.error = null;
    },
    addCommodityFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
      state.success = false;
    },

    // Clear Error
    clearAddCommodityError: (state) => {
      state.error = null;
    },

    // Reset Add Commodity State
    resetAddCommodity: (state) => {
      state.commodity = null;
      state.isLoading = false;
      state.error = null;
      state.success = false;
    },
  },
});

export const {
  addCommodityRequest,
  addCommoditySuccess,
  addCommodityFailure,
  clearAddCommodityError,
  resetAddCommodity,
} = addCommoditySlice.actions;

export default addCommoditySlice.reducer;
