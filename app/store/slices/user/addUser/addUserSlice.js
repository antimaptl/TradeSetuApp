import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  isLoading: false,
  error: null,
  success: false,
};

const addUserSlice = createSlice({
  name: 'addUser',
  initialState,
  reducers: {
    addUserRequest: (state, action) => {
      state.isLoading = true;
      state.error = null;
      state.success = false;
    },
    addUserSuccess: (state, action) => {
      state.isLoading = false;
      state.user = action.payload;
      state.success = true;
      state.error = null;
    },
    addUserFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
      state.success = false;
    },
    clearAddUserError: (state) => {
      state.error = null;
    },
    resetAddUser: (state) => {
      state.user = null;
      state.isLoading = false;
      state.error = null;
      state.success = false;
    },
  },
});

export const {
  addUserRequest,
  addUserSuccess,
  addUserFailure,
  clearAddUserError,
  resetAddUser,
} = addUserSlice.actions;

export default addUserSlice.reducer;
