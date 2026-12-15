import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  company: null,
  message: null,
  isLoading: false,
  error: null,
};

const registerSlice = createSlice({
  name: 'register',
  initialState,
  reducers: {
    // Register Actions
    registerRequest: (state, action) => {
      state.isLoading = true;
      state.error = null;
      state.user = null;
      state.company = null;
    },
    registerSuccess: (state, action) => {
      state.isLoading = false;
      state.user = action.payload.user;
      state.company = action.payload.company;
      state.message = action.payload.message;
      state.error = null;
    },
    registerFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Clear Error
    clearRegisterError: (state) => {
      state.error = null;
    },

    // Reset Register State
    resetRegister: (state) => {
      state.user = null;
      state.company = null;
      state.message = null;
      state.isLoading = false;
      state.error = null;
    },
  },
});

export const {
  registerRequest,
  registerSuccess,
  registerFailure,
  clearRegisterError,
  resetRegister,
} = registerSlice.actions;

export default registerSlice.reducer;
