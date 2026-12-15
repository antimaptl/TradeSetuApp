import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isAppReady: false,
  theme: 'light',
  language: 'en',
  networkStatus: 'online',
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setAppReady: (state, action) => {
      state.isAppReady = action.payload;
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
    },
    setNetworkStatus: (state, action) => {
      state.networkStatus = action.payload;
    },
  },
});

export const {
  setAppReady,
  setTheme,
  setLanguage,
  setNetworkStatus,
} = appSlice.actions;

export default appSlice.reducer;
