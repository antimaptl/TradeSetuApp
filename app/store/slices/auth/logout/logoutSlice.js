import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isLoading: false,
  error: null,
};

const logoutSlice = createSlice({
  name: 'logout',
  initialState,
  reducers: {
    // Logout Actions
    logoutRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    logoutSuccess: (state) => {
      state.isLoading = false;
      state.error = null;
    },
    logoutFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Clear Error
    clearLogoutError: (state) => {
      state.error = null;
    },

    // Reset Logout State
    resetLogout: (state) => {
      state.isLoading = false;
      state.error = null;
    },
  },
});

export const {
  logoutRequest,
  logoutSuccess,
  logoutFailure,
  clearLogoutError,
  resetLogout,
} = logoutSlice.actions;

export default logoutSlice.reducer;
