import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  commodities: [],
  isLoading: false,
  error: null,
  success: false,
};

const genericCommoditySlice = createSlice({
  name: 'genericCommodity',
  initialState,
  reducers: {
    // Get generic commodity list
    getGenericCommodityListRequest: (state) => {
      state.isLoading = true;
      state.error = null;
      state.success = false;
    },
    getGenericCommodityListSuccess: (state, action) => {
      state.isLoading = false;
      state.commodities = action.payload;
      state.success = true;
      state.error = null;
    },
    getGenericCommodityListFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
      state.success = false;
    },
    // Clear error
    clearGenericCommodityError: (state) => {
      state.error = null;
    },
    // Reset state
    resetGenericCommodity: (state) => {
      state.isLoading = false;
      state.error = null;
      state.success = false;
    },
  },
});

export const {
  getGenericCommodityListRequest,
  getGenericCommodityListSuccess,
  getGenericCommodityListFailure,
  clearGenericCommodityError,
  resetGenericCommodity,
} = genericCommoditySlice.actions;

export default genericCommoditySlice.reducer;
