import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  accessToken: null,
  sessionId: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  sessions: [],
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Login Success (called from login saga to update auth state)
    loginSuccess: (state, action) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.sessionId = action.payload.sessionId;
      state.error = null;
    },

    // Logout Success (called from logout saga to clear auth state)
    logoutSuccess: (state) => {
      state.user = null;
      state.accessToken = null;
      state.sessionId = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
      state.sessions = [];
    },

    // Refresh Token Actions
    refreshTokenRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    refreshTokenSuccess: (state, action) => {
      state.isLoading = false;
      state.accessToken = action.payload.accessToken;
      state.sessionId = action.payload.sessionId;
      state.error = null;
    },
    refreshTokenFailure: (state, action) => {
      state.isLoading = false;
      state.user = null;
      state.accessToken = null;
      state.sessionId = null;
      state.isAuthenticated = false;
      state.error = action.payload;
    },

    // Get Sessions Actions
    getSessionsRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    getSessionsSuccess: (state, action) => {
      state.isLoading = false;
      state.sessions = action.payload;
      state.error = null;
    },
    getSessionsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Revoke All Sessions Actions
    revokeAllSessionsRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    revokeAllSessionsSuccess: (state) => {
      state.isLoading = false;
      state.sessions = [];
      state.error = null;
    },
    revokeAllSessionsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Clear Error
    clearError: (state) => {
      state.error = null;
    },

    // Update User (for profile updates)
    updateUser: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
});

export const {
  loginSuccess,
  logoutSuccess,
  refreshTokenRequest,
  refreshTokenSuccess,
  refreshTokenFailure,
  getSessionsRequest,
  getSessionsSuccess,
  getSessionsFailure,
  revokeAllSessionsRequest,
  revokeAllSessionsSuccess,
  revokeAllSessionsFailure,
  clearError,
  updateUser,
} = authSlice.actions;

export default authSlice.reducer;
