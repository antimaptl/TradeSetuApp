import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    invoices: [],
    currentInvoice: null,
    isLoading: false,
    error: null,

    // Search state
    searchResults: [],
    isSearching: false,
    searchError: null,

    // Operation states
    isAdding: false,
    addError: null,
    addSuccess: false,

    isUpdating: false,
    updateError: null,
    updateSuccess: false,

    isDeleting: false,
    deleteError: null,
    deleteSuccess: false,
};

const invoiceSlice = createSlice({
    name: 'invoice',
    initialState,
    reducers: {
        // Get all invoices
        getAllInvoicesRequest: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        getAllInvoicesSuccess: (state, action) => {
            state.isLoading = false;
            state.invoices = action.payload;
            state.error = null;
        },
        getAllInvoicesFailure: (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Get invoice by ID
        getInvoiceByIdRequest: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        getInvoiceByIdSuccess: (state, action) => {
            state.isLoading = false;
            state.currentInvoice = action.payload;
            state.error = null;
        },
        getInvoiceByIdFailure: (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        },

        // Add invoice
        addInvoiceRequest: (state) => {
            state.isAdding = true;
            state.addError = null;
            state.addSuccess = false;
        },
        addInvoiceSuccess: (state, action) => {
            state.isAdding = false;
            state.addSuccess = true;
            state.invoices = [action.payload, ...state.invoices];
        },
        addInvoiceFailure: (state, action) => {
            state.isAdding = false;
            state.addError = action.payload;
            state.addSuccess = false;
        },

        // Update invoice
        updateInvoiceRequest: (state) => {
            state.isUpdating = true;
            state.updateError = null;
            state.updateSuccess = false;
        },
        updateInvoiceSuccess: (state, action) => {
            state.isUpdating = false;
            state.updateSuccess = true;
            // Update in lists
            const index = state.invoices.findIndex(inv => inv.id === action.payload.id);
            if (index !== -1) {
                state.invoices[index] = action.payload;
            }
            if (state.currentInvoice && state.currentInvoice.id === action.payload.id) {
                state.currentInvoice = action.payload;
            }
        },
        updateInvoiceFailure: (state, action) => {
            state.isUpdating = false;
            state.updateError = action.payload;
            state.updateSuccess = false;
        },

        // Delete invoice
        deleteInvoiceRequest: (state) => {
            state.isDeleting = true;
            state.deleteError = null;
            state.deleteSuccess = false;
        },
        deleteInvoiceSuccess: (state, action) => {
            state.isDeleting = false;
            state.deleteSuccess = true;
            state.invoices = state.invoices.filter(inv => inv.id !== action.payload);
        },
        deleteInvoiceFailure: (state, action) => {
            state.isDeleting = false;
            state.deleteError = action.payload;
            state.deleteSuccess = false;
        },

        // Search invoices
        searchInvoiceRequest: (state) => {
            state.isSearching = true;
            state.searchError = null;
        },
        searchInvoiceSuccess: (state, action) => {
            state.isSearching = false;
            state.searchResults = action.payload;
        },
        searchInvoiceFailure: (state, action) => {
            state.isSearching = false;
            state.searchError = action.payload;
        },
        clearSearchResults: (state) => {
            state.searchResults = [];
            state.isSearching = false;
            state.searchError = null;
        },

        // Resets
        resetAddInvoice: (state) => {
            state.isAdding = false;
            state.addError = null;
            state.addSuccess = false;
        },
        resetUpdateInvoice: (state) => {
            state.isUpdating = false;
            state.updateError = null;
            state.updateSuccess = false;
        },
        resetDeleteInvoice: (state) => {
            state.isDeleting = false;
            state.deleteError = null;
            state.deleteSuccess = false;
        },
    },
});

export const {
    getAllInvoicesRequest,
    getAllInvoicesSuccess,
    getAllInvoicesFailure,
    getInvoiceByIdRequest,
    getInvoiceByIdSuccess,
    getInvoiceByIdFailure,
    addInvoiceRequest,
    addInvoiceSuccess,
    addInvoiceFailure,
    updateInvoiceRequest,
    updateInvoiceSuccess,
    updateInvoiceFailure,
    deleteInvoiceRequest,
    deleteInvoiceSuccess,
    deleteInvoiceFailure,
    searchInvoiceRequest,
    searchInvoiceSuccess,
    searchInvoiceFailure,
    clearSearchResults,
    resetAddInvoice,
    resetUpdateInvoice,
    resetDeleteInvoice,
} = invoiceSlice.actions;

export default invoiceSlice.reducer;
