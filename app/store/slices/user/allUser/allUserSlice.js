import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  users: [],
  isLoading: false,
  error: null,
  success: false,
  message: null,
};

const allUserSlice = createSlice({
  name: 'allUser',
  initialState,
  reducers: {
    // Get all users
    getAllUsersRequest: (state) => {
      state.isLoading = true;
      state.error = null;
      state.success = false;
    },
    getAllUsersSuccess: (state, action) => {
      state.isLoading = false;
      state.users = action.payload;
      state.success = true;
      state.error = null;
    },
    getAllUsersFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
      state.success = false;
    },
    // Update user
    updateUserRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    updateUserSuccess: (state, action) => {
      state.isLoading = false;
      state.users = state.users.map(user =>
        user.id === action.payload.id ? action.payload : user
      );
      state.message = 'User updated successfully';
      state.error = null;
    },
    updateUserFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Delete user
    deleteUserRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    deleteUserSuccess: (state, action) => {
      state.isLoading = false;
      state.users = state.users.filter(user => user.id !== action.payload);
      state.message = 'User deleted successfully';
      state.error = null;
    },
    deleteUserFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Clear error
    clearAllUserError: (state) => {
      state.error = null;
    },
    // Clear message
    clearAllUserMessage: (state) => {
      state.message = null;
    },
    // Reset state
    resetAllUser: (state) => {
      state.isLoading = false;
      state.error = null;
      state.success = false;
      state.message = null;
    },
  },
});

export const {
  getAllUsersRequest,
  getAllUsersSuccess,
  getAllUsersFailure,
  updateUserRequest,
  updateUserSuccess,
  updateUserFailure,
  deleteUserRequest,
  deleteUserSuccess,
  deleteUserFailure,
  clearAllUserError,
  clearAllUserMessage,
  resetAllUser,
} = allUserSlice.actions;

export default allUserSlice.reducer;
