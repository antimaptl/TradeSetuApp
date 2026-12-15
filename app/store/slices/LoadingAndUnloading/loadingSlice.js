import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { createContractLoadingApi, updateContractLoadingApi, addVehicleChangeApi } from '../../../services/api/LoadingAndUnloading/loadingApi';

const initialState = {
  loading: false,
  error: null,
  success: false,
  loadingData: null,
  contracts: [],
  searchLoading: false,
  searchError: null,
  contractLoadings: [],
  isFetchingLoadings: false,
  fetchLoadingsError: null,
};


// Async Thunk for submitting loading data (FormData)
export const submitLoadingData = createAsyncThunk(
  'loadingAndUnloading/submitLoadingData',
  async (loadingData, { rejectWithValue }) => {
    try {
      const response = await createContractLoadingApi(loadingData);
      return response;
    } catch (error) {
      // Return a serializable error object
      return rejectWithValue(error.response?.data || error.message || 'An error occurred');
    }
  }
);

// Async Thunk for updating loading data (JSON)
export const updateLoadingData = createAsyncThunk(
  'loadingAndUnloading/updateLoadingData',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await updateContractLoadingApi(id, data);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message || 'An error occurred');
    }
  }
);

// Async Thunk for adding vehicle change (JSON)
export const addVehicleChange = createAsyncThunk(
  'loadingAndUnloading/addVehicleChange',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await addVehicleChangeApi(id, data);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message || 'An error occurred');
    }
  }
);

const loadingAndUnloadingSlice = createSlice({
  name: 'loadingAndUnloading',
  initialState,
  reducers: {
    // Fetch all contracts with invoices and loading
    fetchContractsWithLoadingRequest: (state) => {
      state.searchLoading = true;
      state.searchError = null;
    },
    fetchContractsWithLoadingSuccess: (state, action) => {
      state.searchLoading = false;
      state.contracts = action.payload;
      state.searchError = null;
    },
    fetchContractsWithLoadingFailure: (state, action) => {
      state.searchLoading = false;
      state.searchError = action.payload;
    },

    // Search contracts
    searchContractsRequest: (state) => {
      state.searchLoading = true;
      state.searchError = null;
    },
    searchContractsSuccess: (state, action) => {
      state.searchLoading = false;
      state.contracts = action.payload;
      state.searchError = null;
    },
    searchContractsFailure: (state, action) => {
      state.searchLoading = false;
      state.searchError = action.payload;
    },

    // Clear search results
    clearSearchResults: (state) => {
      state.contracts = [];
      state.searchError = null;
    },

    // Create Contract Loading
    createContractLoadingRequest: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    createContractLoadingSuccess: (state, action) => {
      state.loading = false;
      state.success = true;
      state.loadingData = action.payload; // Store response if needed
      state.error = null;
    },
    createContractLoadingFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.success = false;
    },

    // Reset loading state
    resetLoading: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.loadingData = null;
    },

    // Fetch all contract loadings
    fetchContractLoadingsRequest: (state) => {
      state.isFetchingLoadings = true;
      state.fetchLoadingsError = null;
    },
    fetchContractLoadingsSuccess: (state, action) => {
      state.isFetchingLoadings = false;
      state.contractLoadings = action.payload;
      state.fetchLoadingsError = null;
    },
    fetchContractLoadingsFailure: (state, action) => {
      state.isFetchingLoadings = false;
      state.fetchLoadingsError = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitLoadingData.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(submitLoadingData.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.loadingData = action.payload;
        state.error = null;
      })
      .addCase(submitLoadingData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Update Loading Data Thunk
      .addCase(updateLoadingData.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateLoadingData.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.loadingData = action.payload;
        state.error = null;
      })
      .addCase(updateLoadingData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Add Vehicle Change Thunk
      .addCase(addVehicleChange.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(addVehicleChange.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.loadingData = action.payload;
        state.error = null;
      })
      .addCase(addVehicleChange.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      });
  },
});

export const {
  fetchContractsWithLoadingRequest,
  fetchContractsWithLoadingSuccess,
  fetchContractsWithLoadingFailure,
  searchContractsRequest,
  searchContractsSuccess,
  searchContractsFailure,
  clearSearchResults,
  createContractLoadingRequest,
  createContractLoadingSuccess,
  createContractLoadingFailure,
  resetLoading,
  fetchContractLoadingsRequest,
  fetchContractLoadingsSuccess,
  fetchContractLoadingsFailure,
} = loadingAndUnloadingSlice.actions;

export default loadingAndUnloadingSlice.reducer;
