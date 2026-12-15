import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    // Search state
    isSearching: false,
    searchResults: [],
    searchError: null,

    // Amend state
    isAmending: false,
    amendSuccess: false,
    amendError: null,
    amendedContract: null,
};

const amendContractSlice = createSlice({
    name: 'amendContract',
    initialState,
    reducers: {
        // Search Actions
        searchContractRequest: (state) => {
            state.isSearching = true;
            state.searchError = null;
            state.searchResults = [];
        },
        searchContractSuccess: (state, action) => {
            state.isSearching = false;
            state.searchResults = action.payload;
            state.searchError = null;
        },
        searchContractFailure: (state, action) => {
            state.isSearching = false;
            state.searchError = action.payload;
        },
        resetSearch: (state) => {
            state.searchResults = [];
            state.searchError = null;
            state.isSearching = false;
        },

        // Amend Actions
        amendContractRequest: (state) => {
            state.isAmending = true;
            state.amendError = null;
            state.amendSuccess = false;
        },
        amendContractSuccess: (state, action) => {
            state.isAmending = false;
            state.amendedContract = action.payload;
            state.amendSuccess = true;
            state.amendError = null;
        },
        amendContractFailure: (state, action) => {
            state.isAmending = false;
            state.amendError = action.payload;
            state.amendSuccess = false;
        },
        resetAmend: (state) => {
            state.isAmending = false;
            state.amendSuccess = false;
            state.amendError = null;
            state.amendedContract = null;
        },
    },
});

export const {
    searchContractRequest,
    searchContractSuccess,
    searchContractFailure,
    resetSearch,
    amendContractRequest,
    amendContractSuccess,
    amendContractFailure,
    resetAmend,
} = amendContractSlice.actions;

export default amendContractSlice.reducer;
