import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    searchResults: [],
    selectedLoadingRecord: null,
    searchLoading: false,
    submitLoading: false,
    error: null,
    success: false,
    message: '',
    currentUnloading: null,
    allUnloadings: [],
    allUnloadingsLoading: false,
    allUnloadingsError: null,

    // Post Unloading Extended State
    postDetail: null,
    loadingPostDetail: false,
    errorPostDetail: null,
    submittingLiabilityChoice: false,
    submittingFinalReport: false,
    submittingClaimHeadResponse: false,

    // Rejection Consignments State
    rejections: [],
    loadingRejections: false,
    errorRejections: null,
    submittingSellerRejectionResponse: false,
    submittingBuyerRejectionRevision: false,
};

const unloadingSlice = createSlice({
    name: 'unloading',
    initialState,
    reducers: {
        // Search Loading Records
        searchLoadingRecordsRequest: (state) => {
            state.searchLoading = true;
            state.error = null;
        },
        searchLoadingRecordsSuccess: (state, action) => {
            state.searchLoading = false;
            state.searchResults = action.payload;
            state.error = null;
        },
        searchLoadingRecordsFailure: (state, action) => {
            state.searchLoading = false;
            state.error = action.payload;
        },

        // Create Contract Unloading
        createContractUnloadingRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        createContractUnloadingSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.currentUnloading = action.payload.contractUnloading;
            state.message = action.payload.message;
            if (state.selectedLoadingRecord && action.payload?.contractUnloading?.id) {
                state.selectedLoadingRecord = {
                    ...state.selectedLoadingRecord,
                    contract_unloading_id: action.payload.contractUnloading.id,
                    contractUnloadingId: action.payload.contractUnloading.id
                };
            }
        },
        createContractUnloadingFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
            state.success = false;
        },

        // Submit Pre-Unloading Combined Data
        submitPreUnloadingDataRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        submitPreUnloadingDataSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.currentUnloading = action.payload.unloading;
            state.message = action.payload.message || 'Submitted successfully';
            state.error = null;
        },
        submitPreUnloadingDataFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
            state.success = false;
        },

        // Single Pre-Unloading Detail Submission
        addPreUnloadingDetailRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
        },
        addPreUnloadingDetailSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.message = action.payload.message;
        },
        addPreUnloadingDetailFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
        },

        // Interim Report
        addInterimReportRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
        },
        addInterimReportSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.message = action.payload.message;
        },
        addInterimReportFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
        },

        // Post-Unloading Detail (Stage A)
        addPostUnloadingDetailRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        addPostUnloadingDetailSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.postDetail = action.payload.detail || action.payload;
            state.message = action.payload.message || "Stage A Unloading submitted successfully";
        },
        addPostUnloadingDetailFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
            state.success = false;
        },

        // Fetch Post Unloading Details
        fetchPostUnloadingDetailRequest: (state) => {
            state.loadingPostDetail = true;
            state.errorPostDetail = null;
        },
        fetchPostUnloadingDetailSuccess: (state, action) => {
            state.loadingPostDetail = false;
            state.postDetail = action.payload;
            state.errorPostDetail = null;
            if (state.selectedLoadingRecord && action.payload?.contract_unloading_id) {
                state.selectedLoadingRecord = {
                    ...state.selectedLoadingRecord,
                    contract_unloading_id: action.payload.contract_unloading_id,
                    contractUnloadingId: action.payload.contract_unloading_id
                };
            }
        },
        fetchPostUnloadingDetailFailure: (state, action) => {
            state.loadingPostDetail = false;
            state.errorPostDetail = action.payload;
        },

        // Submit Seller Liability Choice
        submitLiabilityChoiceRequest: (state) => {
            state.submittingLiabilityChoice = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        submitLiabilityChoiceSuccess: (state, action) => {
            state.submittingLiabilityChoice = false;
            state.success = true;
            state.postDetail = action.payload.detail || action.payload;
            state.message = action.payload.message || "Liability choice submitted successfully";
        },
        submitLiabilityChoiceFailure: (state, action) => {
            state.submittingLiabilityChoice = false;
            state.error = action.payload;
            state.success = false;
        },

        // Submit Final Report (Stage B)
        submitFinalReportRequest: (state) => {
            state.submittingFinalReport = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        submitFinalReportSuccess: (state, action) => {
            state.submittingFinalReport = false;
            state.success = true;
            state.postDetail = action.payload.detail || action.payload;
            state.message = action.payload.message || "Stage B Final Report submitted successfully";
        },
        submitFinalReportFailure: (state, action) => {
            state.submittingFinalReport = false;
            state.error = action.payload;
            state.success = false;
        },

        // Submit Claim Head Seller Response
        submitClaimHeadResponseRequest: (state) => {
            state.submittingClaimHeadResponse = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        submitClaimHeadResponseSuccess: (state, action) => {
            state.submittingClaimHeadResponse = false;
            state.success = true;
            state.postDetail = action.payload.detail || action.payload;
            state.message = action.payload.message || "Claim head decision submitted successfully";
        },
        submitClaimHeadResponseFailure: (state, action) => {
            state.submittingClaimHeadResponse = false;
            state.error = action.payload;
            state.success = false;
        },

        // Rejected Consignment Creation
        addRejectedConsignmentRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        addRejectedConsignmentSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.message = action.payload.message || "Rejection submitted successfully";
        },
        addRejectedConsignmentFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
            state.success = false;
        },

        // Fetch All Rejections
        fetchRejectedConsignmentsRequest: (state) => {
            state.loadingRejections = true;
            state.errorRejections = null;
        },
        fetchRejectedConsignmentsSuccess: (state, action) => {
            state.loadingRejections = false;
            state.rejections = action.payload.rejections || action.payload;
            state.errorRejections = null;
        },
        fetchRejectedConsignmentsFailure: (state, action) => {
            state.loadingRejections = false;
            state.errorRejections = action.payload;
        },

        // Submit Seller Rejection Response
        submitRejectConsignmentSellerResponseRequest: (state) => {
            state.submittingSellerRejectionResponse = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        submitRejectConsignmentSellerResponseSuccess: (state, action) => {
            state.submittingSellerRejectionResponse = false;
            state.success = true;
            state.message = action.payload.message || "Seller response recorded successfully";
        },
        submitRejectConsignmentSellerResponseFailure: (state, action) => {
            state.submittingSellerRejectionResponse = false;
            state.error = action.payload;
            state.success = false;
        },

        // Submit Buyer Rejection Revision
        submitRejectConsignmentBuyerRevisionRequest: (state) => {
            state.submittingBuyerRejectionRevision = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        submitRejectConsignmentBuyerRevisionSuccess: (state, action) => {
            state.submittingBuyerRejectionRevision = false;
            state.success = true;
            state.message = action.payload.message || "Buyer revision submitted successfully";
        },
        submitRejectConsignmentBuyerRevisionFailure: (state, action) => {
            state.submittingBuyerRejectionRevision = false;
            state.error = action.payload;
            state.success = false;
        },

        // Submit Seller Response for Pre/Interim
        submitSellerResponseRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        submitSellerResponseSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.message = action.payload.message || 'Response submitted successfully';
            state.error = null;
        },
        submitSellerResponseFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
            state.success = false;
        },

        // Submit Pre-Unloading Seller Response
        submitPreUnloadingSellerResponseRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        submitPreUnloadingSellerResponseSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.message = action.payload.message || 'Response submitted successfully';
            state.error = null;
        },
        submitPreUnloadingSellerResponseFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
            state.success = false;
        },

        // Upload Sampling Video (Pre or Interim)
        uploadSamplingVideoRequest: (state) => {
            state.submitLoading = true;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        uploadSamplingVideoSuccess: (state, action) => {
            state.submitLoading = false;
            state.success = true;
            state.message = action.payload.message || 'Sampling video uploaded successfully';
            state.error = null;
        },
        uploadSamplingVideoFailure: (state, action) => {
            state.submitLoading = false;
            state.error = action.payload;
            state.success = false;
        },

        setSelectedLoadingRecord: (state, action) => {
            state.selectedLoadingRecord = action.payload;
        },
        setCurrentUnloading: (state, action) => {
            state.currentUnloading = action.payload;
        },
        resetUnloadingState: (state) => {
            state.error = null;
            state.success = false;
            state.message = '';
            state.submitLoading = false;
            state.searchResults = [];
            state.selectedLoadingRecord = null;
            state.postDetail = null;
            state.loadingPostDetail = false;
            state.errorPostDetail = null;
            state.submittingLiabilityChoice = false;
            state.submittingFinalReport = false;
            state.submittingClaimHeadResponse = false;

            // Rejections Reset
            state.rejections = [];
            state.loadingRejections = false;
            state.errorRejections = null;
            state.submittingSellerRejectionResponse = false;
            state.submittingBuyerRejectionRevision = false;
        },
        clearSuccessAndError: (state) => {
            state.success = false;
            state.error = null;
            state.message = '';
        },
        clearSearchResults: (state) => {
            state.searchResults = [];
        },
        fetchAllUnloadingsRequest: (state) => {
            state.allUnloadingsLoading = true;
            state.allUnloadingsError = null;
        },
        fetchAllUnloadingsSuccess: (state, action) => {
            state.allUnloadingsLoading = false;
            state.allUnloadings = action.payload;
            state.allUnloadingsError = null;
        },
        fetchAllUnloadingsFailure: (state, action) => {
            state.allUnloadingsLoading = false;
            state.allUnloadingsError = action.payload;
        }
    },
});

export const {
    searchLoadingRecordsRequest,
    searchLoadingRecordsSuccess,
    searchLoadingRecordsFailure,
    createContractUnloadingRequest,
    createContractUnloadingSuccess,
    createContractUnloadingFailure,
    submitPreUnloadingDataRequest,
    submitPreUnloadingDataSuccess,
    submitPreUnloadingDataFailure,
    addPreUnloadingDetailRequest,
    addPreUnloadingDetailSuccess,
    addPreUnloadingDetailFailure,
    addInterimReportRequest,
    addInterimReportSuccess,
    addInterimReportFailure,
    addPostUnloadingDetailRequest,
    addPostUnloadingDetailSuccess,
    addPostUnloadingDetailFailure,
    fetchPostUnloadingDetailRequest,
    fetchPostUnloadingDetailSuccess,
    fetchPostUnloadingDetailFailure,
    submitLiabilityChoiceRequest,
    submitLiabilityChoiceSuccess,
    submitLiabilityChoiceFailure,
    submitFinalReportRequest,
    submitFinalReportSuccess,
    submitFinalReportFailure,
    submitClaimHeadResponseRequest,
    submitClaimHeadResponseSuccess,
    submitClaimHeadResponseFailure,
    addRejectedConsignmentRequest,
    addRejectedConsignmentSuccess,
    addRejectedConsignmentFailure,
    fetchRejectedConsignmentsRequest,
    fetchRejectedConsignmentsSuccess,
    fetchRejectedConsignmentsFailure,
    submitRejectConsignmentSellerResponseRequest,
    submitRejectConsignmentSellerResponseSuccess,
    submitRejectConsignmentSellerResponseFailure,
    submitRejectConsignmentBuyerRevisionRequest,
    submitRejectConsignmentBuyerRevisionSuccess,
    submitRejectConsignmentBuyerRevisionFailure,
    submitSellerResponseRequest,
    submitSellerResponseSuccess,
    submitSellerResponseFailure,
    submitPreUnloadingSellerResponseRequest,
    submitPreUnloadingSellerResponseSuccess,
    submitPreUnloadingSellerResponseFailure,
    uploadSamplingVideoRequest,
    uploadSamplingVideoSuccess,
    uploadSamplingVideoFailure,
    setSelectedLoadingRecord,
    setCurrentUnloading,
    resetUnloadingState,
    clearSuccessAndError,
    clearSearchResults,
    fetchAllUnloadingsRequest,
    fetchAllUnloadingsSuccess,
    fetchAllUnloadingsFailure
} = unloadingSlice.actions;

export default unloadingSlice.reducer;
