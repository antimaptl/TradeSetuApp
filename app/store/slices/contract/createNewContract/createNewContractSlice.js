import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Representatives data
  sellerRepresentatives: [],
  buyerRepresentatives: [],
  sellerBrokerRepresentatives: [],
  buyerBrokerRepresentatives: [],
  
  // Loading states
  isLoading: false,
  isFetchingSellerRep: false,
  isFetchingBuyerRep: false,
  isFetchingSellerBrokerRep: false,
  isFetchingBuyerBrokerRep: false,
  
  // Contract creation
  contract: null,
  isCreating: false,
  createSuccess: false,
  createError: null,
  
  // Error states
  error: null,
  sellerRepError: null,
  buyerRepError: null,
  sellerBrokerRepError: null,
  buyerBrokerRepError: null,
};

const createNewContractSlice = createSlice({
  name: 'createNewContract',
  initialState,
  reducers: {
    // Get Seller Representatives
    getSellerRepresentativesRequest: (state, action) => {
      state.isFetchingSellerRep = true;
      state.sellerRepError = null;
    },
    getSellerRepresentativesSuccess: (state, action) => {
      state.isFetchingSellerRep = false;
      state.sellerRepresentatives = action.payload;
      state.sellerRepError = null;
    },
    getSellerRepresentativesFailure: (state, action) => {
      state.isFetchingSellerRep = false;
      state.sellerRepError = action.payload;
    },

    // Get Buyer Representatives
    getBuyerRepresentativesRequest: (state, action) => {
      state.isFetchingBuyerRep = true;
      state.buyerRepError = null;
    },
    getBuyerRepresentativesSuccess: (state, action) => {
      state.isFetchingBuyerRep = false;
      state.buyerRepresentatives = action.payload;
      state.buyerRepError = null;
    },
    getBuyerRepresentativesFailure: (state, action) => {
      state.isFetchingBuyerRep = false;
      state.buyerRepError = action.payload;
    },

    // Get Seller Broker Representatives
    getSellerBrokerRepresentativesRequest: (state, action) => {
      state.isFetchingSellerBrokerRep = true;
      state.sellerBrokerRepError = null;
    },
    getSellerBrokerRepresentativesSuccess: (state, action) => {
      state.isFetchingSellerBrokerRep = false;
      state.sellerBrokerRepresentatives = action.payload;
      state.sellerBrokerRepError = null;
    },
    getSellerBrokerRepresentativesFailure: (state, action) => {
      state.isFetchingSellerBrokerRep = false;
      state.sellerBrokerRepError = action.payload;
    },

    // Get Buyer Broker Representatives
    getBuyerBrokerRepresentativesRequest: (state, action) => {
      state.isFetchingBuyerBrokerRep = true;
      state.buyerBrokerRepError = null;
    },
    getBuyerBrokerRepresentativesSuccess: (state, action) => {
      state.isFetchingBuyerBrokerRep = false;
      state.buyerBrokerRepresentatives = action.payload;
      state.buyerBrokerRepError = null;
    },
    getBuyerBrokerRepresentativesFailure: (state, action) => {
      state.isFetchingBuyerBrokerRep = false;
      state.buyerBrokerRepError = action.payload;
    },

    // Create Contract
    createContractRequest: (state) => {
      state.isCreating = true;
      state.createError = null;
      state.createSuccess = false;
    },
    createContractSuccess: (state, action) => {
      state.isCreating = false;
      state.contract = action.payload;
      state.createSuccess = true;
      state.createError = null;
    },
    createContractFailure: (state, action) => {
      state.isCreating = false;
      state.createError = action.payload;
      state.createSuccess = false;
    },

    // Reset Contract Creation
    resetCreateContract: (state) => {
      state.contract = null;
      state.isCreating = false;
      state.createSuccess = false;
      state.createError = null;
    },

    // Reset all representatives
    resetAllRepresentatives: (state) => {
      state.sellerRepresentatives = [];
      state.buyerRepresentatives = [];
      state.sellerBrokerRepresentatives = [];
      state.buyerBrokerRepresentatives = [];
      state.sellerRepError = null;
      state.buyerRepError = null;
      state.sellerBrokerRepError = null;
      state.buyerBrokerRepError = null;
    },

    // Reset specific representative type
    resetSellerRepresentatives: (state) => {
      state.sellerRepresentatives = [];
      state.sellerRepError = null;
    },
    resetBuyerRepresentatives: (state) => {
      state.buyerRepresentatives = [];
      state.buyerRepError = null;
    },
    resetSellerBrokerRepresentatives: (state) => {
      state.sellerBrokerRepresentatives = [];
      state.sellerBrokerRepError = null;
    },
    resetBuyerBrokerRepresentatives: (state) => {
      state.buyerBrokerRepresentatives = [];
      state.buyerBrokerRepError = null;
    },
  },
});

export const {
  getSellerRepresentativesRequest,
  getSellerRepresentativesSuccess,
  getSellerRepresentativesFailure,
  getBuyerRepresentativesRequest,
  getBuyerRepresentativesSuccess,
  getBuyerRepresentativesFailure,
  getSellerBrokerRepresentativesRequest,
  getSellerBrokerRepresentativesSuccess,
  getSellerBrokerRepresentativesFailure,
  getBuyerBrokerRepresentativesRequest,
  getBuyerBrokerRepresentativesSuccess,
  getBuyerBrokerRepresentativesFailure,
  createContractRequest,
  createContractSuccess,
  createContractFailure,
  resetCreateContract,
  resetAllRepresentatives,
  resetSellerRepresentatives,
  resetBuyerRepresentatives,
  resetSellerBrokerRepresentatives,
  resetBuyerBrokerRepresentatives,
} = createNewContractSlice.actions;

export default createNewContractSlice.reducer;
