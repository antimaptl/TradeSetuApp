import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Categories state
  categories: [],
  isLoadingCategories: false,
  categoriesError: null,
  
  // Subcategories state
  subcategories: [],
  isLoadingSubcategories: false,
  subcategoriesError: null,
  
  // Varieties state
  varieties: [],
  isLoadingVarieties: false,
  varietiesError: null,
  
  // Add schedule state
  isAdding: false,
  addError: null,
  addSuccess: false,
};

const addQualityandRebateSlice = createSlice({
  name: 'addQualityandRebate',
  initialState,
  reducers: {
    // Get categories
    getCategoriesRequest: (state) => {
      state.isLoadingCategories = true;
      state.categoriesError = null;
    },
    getCategoriesSuccess: (state, action) => {
      state.isLoadingCategories = false;
      state.categories = action.payload;
      state.categoriesError = null;
    },
    getCategoriesFailure: (state, action) => {
      state.isLoadingCategories = false;
      state.categoriesError = action.payload;
    },

    // Get subcategories
    getSubcategoriesRequest: (state) => {
      state.isLoadingSubcategories = true;
      state.subcategoriesError = null;
      state.subcategories = []; // Clear previous subcategories
      state.varieties = []; // Clear varieties when category changes
    },
    getSubcategoriesSuccess: (state, action) => {
      state.isLoadingSubcategories = false;
      state.subcategories = action.payload;
      state.subcategoriesError = null;
    },
    getSubcategoriesFailure: (state, action) => {
      state.isLoadingSubcategories = false;
      state.subcategoriesError = action.payload;
    },

    // Get varieties
    getVarietiesRequest: (state) => {
      state.isLoadingVarieties = true;
      state.varietiesError = null;
      state.varieties = []; // Clear previous varieties
    },
    getVarietiesSuccess: (state, action) => {
      state.isLoadingVarieties = false;
      state.varieties = action.payload;
      state.varietiesError = null;
    },
    getVarietiesFailure: (state, action) => {
      state.isLoadingVarieties = false;
      state.varietiesError = action.payload;
    },

    // Add quality rebate schedule
    addQualityRebateScheduleRequest: (state) => {
      state.isAdding = true;
      state.addError = null;
      state.addSuccess = false;
    },
    addQualityRebateScheduleSuccess: (state) => {
      state.isAdding = false;
      state.addSuccess = true;
      state.addError = null;
    },
    addQualityRebateScheduleFailure: (state, action) => {
      state.isAdding = false;
      state.addError = action.payload;
      state.addSuccess = false;
    },

    // Reset states
    resetAddQualityRebate: (state) => {
      state.isAdding = false;
      state.addError = null;
      state.addSuccess = false;
    },
    clearSubcategories: (state) => {
      state.subcategories = [];
      state.varieties = [];
    },
    clearVarieties: (state) => {
      state.varieties = [];
    },
  },
});

export const {
  getCategoriesRequest,
  getCategoriesSuccess,
  getCategoriesFailure,
  getSubcategoriesRequest,
  getSubcategoriesSuccess,
  getSubcategoriesFailure,
  getVarietiesRequest,
  getVarietiesSuccess,
  getVarietiesFailure,
  addQualityRebateScheduleRequest,
  addQualityRebateScheduleSuccess,
  addQualityRebateScheduleFailure,
  resetAddQualityRebate,
  clearSubcategories,
  clearVarieties,
} = addQualityandRebateSlice.actions;

export default addQualityandRebateSlice.reducer;
