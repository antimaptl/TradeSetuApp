import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  commodities: [],
  isLoading: false,
  error: null,
  success: false,
};

const allCommoditySlice = createSlice({
  name: 'allCommodity',
  initialState,
  reducers: {
    // Get all commodities
    getAllCommoditiesRequest: (state) => {
      state.isLoading = true;
      state.error = null;
      state.success = false;
    },
    getAllCommoditiesSuccess: (state, action) => {
      state.isLoading = false;
      state.commodities = action.payload;
      state.success = true;
      state.error = null;
    },
    getAllCommoditiesFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
      state.success = false;
    },
    // Update commodity
    updateCommodityRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    updateCommoditySuccess: (state, action) => {
      state.isLoading = false;
      state.commodities = state.commodities.map(commodity =>
        commodity.id === action.payload.id ? action.payload : commodity
      );
      state.error = null;
    },
    updateCommodityFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Delete commodity
    deleteCommodityRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    deleteCommoditySuccess: (state, action) => {
      state.isLoading = false;
      // Filter by variety_id since that's what we're deleting
      state.commodities = state.commodities.filter(commodity => commodity.variety_id !== action.payload);
      state.error = null;
    },
    deleteCommodityFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Clear error
    clearAllCommodityError: (state) => {
      state.error = null;
    },
    // Reset state
    resetAllCommodity: (state) => {
      state.isLoading = false;
      state.error = null;
      state.success = false;
    },
  },
});

export const {
  getAllCommoditiesRequest,
  getAllCommoditiesSuccess,
  getAllCommoditiesFailure,
  updateCommodityRequest,
  updateCommoditySuccess,
  updateCommodityFailure,
  deleteCommodityRequest,
  deleteCommoditySuccess,
  deleteCommodityFailure,
  clearAllCommodityError,
  resetAllCommodity,
} = allCommoditySlice.actions;

export default allCommoditySlice.reducer;
