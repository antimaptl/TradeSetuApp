import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  profile: null,
  users: [],
  isLoading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    // Get User Profile Actions
    getUserProfileRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    getUserProfileSuccess: (state, action) => {
      state.isLoading = false;
      state.profile = action.payload;
      state.error = null;
    },
    getUserProfileFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Update User Profile Actions
    updateUserProfileRequest: (state, action) => {
      state.isLoading = true;
      state.error = null;
    },
    updateUserProfileSuccess: (state, action) => {
      state.isLoading = false;
      state.profile = action.payload;
      state.error = null;
    },
    updateUserProfileFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Change Password Actions
    changePasswordRequest: (state, action) => {
      state.isLoading = true;
      state.error = null;
    },
    changePasswordSuccess: (state) => {
      state.isLoading = false;
      state.error = null;
    },
    changePasswordFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Get All Users Actions (Admin)
    getAllUsersRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    getAllUsersSuccess: (state, action) => {
      state.isLoading = false;
      state.users = action.payload;
      state.error = null;
    },
    getAllUsersFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Clear Error
    clearUserError: (state) => {
      state.error = null;
    },
  },
});

export const {
  getUserProfileRequest,
  getUserProfileSuccess,
  getUserProfileFailure,
  updateUserProfileRequest,
  updateUserProfileSuccess,
  updateUserProfileFailure,
  changePasswordRequest,
  changePasswordSuccess,
  changePasswordFailure,
  getAllUsersRequest,
  getAllUsersSuccess,
  getAllUsersFailure,
  clearUserError,
} = userSlice.actions;

export default userSlice.reducer;
