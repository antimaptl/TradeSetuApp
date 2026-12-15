import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Search state
  searchResults: [],
  isSearching: false,
  searchError: null,
  
  // Add party state
  party: null,
  isAdding: false,
  addError: null,
  addSuccess: false,
};

const addPartySlice = createSlice({
  name: 'addParty',
  initialState,
  reducers: {
    // Search Party Actions
    searchPartyRequest: (state, action) => {
      state.isSearching = true;
      state.searchError = null;
      state.searchResults = [];
    },
    searchPartySuccess: (state, action) => {
      state.isSearching = false;
      state.searchResults = action.payload;
      state.searchError = null;
    },
    searchPartyFailure: (state, action) => {
      state.isSearching = false;
      state.searchError = action.payload;
      state.searchResults = [];
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchError = null;
      state.isSearching = false;
    },

    // Add Party Actions
    addPartyRequest: (state, action) => {
      state.isAdding = true;
      state.addError = null;
      state.addSuccess = false;
      state.party = null;
    },
    addPartySuccess: (state, action) => {
      state.isAdding = false;
      state.party = action.payload;
      state.addSuccess = true;
      state.addError = null;
    },
    addPartyFailure: (state, action) => {
      state.isAdding = false;
      state.addError = action.payload;
      state.addSuccess = false;
    },

    // Clear Error
    clearAddPartyError: (state) => {
      state.addError = null;
      state.searchError = null;
    },

    // Reset Add Party State
    resetAddParty: (state) => {
      state.party = null;
      state.isAdding = false;
      state.addError = null;
      state.addSuccess = false;
      state.searchResults = [];
      state.isSearching = false;
      state.searchError = null;
    },
  },
});

export const {
  searchPartyRequest,
  searchPartySuccess,
  searchPartyFailure,
  clearSearchResults,
  addPartyRequest,
  addPartySuccess,
  addPartyFailure,
  clearAddPartyError,
  resetAddParty,
} = addPartySlice.actions;

export default addPartySlice.reducer;
