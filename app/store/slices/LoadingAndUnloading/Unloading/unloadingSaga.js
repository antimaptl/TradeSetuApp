import { call, put, takeLatest, all } from 'redux-saga/effects';
import {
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
    fetchAllUnloadingsRequest,
    fetchAllUnloadingsSuccess,
    fetchAllUnloadingsFailure,
    submitSellerResponseRequest,
    submitSellerResponseSuccess,
    submitSellerResponseFailure,
    submitPreUnloadingSellerResponseRequest,
    submitPreUnloadingSellerResponseSuccess,
    submitPreUnloadingSellerResponseFailure,
    uploadSamplingVideoRequest,
    uploadSamplingVideoSuccess,
    uploadSamplingVideoFailure,
} from './unloadingSlice';
import {
    searchLoadingApi,
    addContractUnloadingApi,
    addPreUnloadingDetailApi,
    addInterimReportApi,
    addPostUnloadingDetailApi,
    getPostUnloadingDetailApi,
    submitPostUnloadingLiabilityChoiceApi,
    submitPostUnloadingFinalReportApi,
    submitPostUnloadingClaimHeadResponseApi,
    addRejectedConsignmentApi,
    getRejectedConsignmentsApi,
    submitRejectConsignmentSellerResponseApi,
    submitRejectConsignmentBuyerRevisionApi,
    getAllUnloadingsApi,
    submitSellerResponseApi,
    submitPreUnloadingSellerResponseApi,
    uploadPreUnloadingVideoApi,
    uploadInterimVideoApi,
} from '../../../../services/api/LoadingAndUnloading/unloadingApi';
import { uploadFileToR2 } from '../../../../services/api/uploadApi';

const getErrorMessage = (error) => {
    if (typeof error === 'string') return error;
    if (error?.response?.data?.message) return error.response.data.message;
    if (error?.response?.data?.error) {
        return typeof error.response.data.error === 'string' 
            ? error.response.data.error 
            : JSON.stringify(error.response.data.error);
    }
    if (error?.message) return error.message;
    return JSON.stringify(error || 'An unknown error occurred');
};

// Search Records
function* searchLoadingRecordsSaga(action) {
    try {
        const response = yield call(searchLoadingApi, action.payload);
        yield put(searchLoadingRecordsSuccess(response));
    } catch (error) {
        console.error('Search Loading Records Saga Error:', error);
        yield put(searchLoadingRecordsFailure(getErrorMessage(error)));
    }
}

// Create Unloading Main Record
// If `action.payload.postData` is provided, it will chain directly into the post-unloading
// submission using the real unloading ID returned by the API (works for both new AND existing records).
function* createContractUnloadingSaga(action) {
    try {
        const { postData, ...unloadingPayload } = action.payload;
        const response = yield call(addContractUnloadingApi, unloadingPayload);

        // The API returns contractUnloading regardless of whether it was newly created
        // or already existed (isExisting: true). Extract the real ID here.
        const unloadingId = response.contractUnloading?.id;

        if (postData && unloadingId) {
            // Chain post-unloading submission with the correct ID
            const postResponse = yield call(addPostUnloadingDetailApi, unloadingId, postData);
            yield put(createContractUnloadingSuccess({
                contractUnloading: response.contractUnloading,
                message: postResponse.message || response.message
            }));
            // Refresh the post-unloading details view
            yield put(fetchPostUnloadingDetailRequest(unloadingId));
        } else {
            yield put(createContractUnloadingSuccess(response));
        }
    } catch (error) {
        console.error('Create Contract Unloading Saga Error:', error);
        yield put(createContractUnloadingFailure(getErrorMessage(error)));
    }
}

// Submit Pre-Unloading Combined Data
function* submitPreUnloadingDataSaga(action) {
    try {
        const { contract_loading_id, invoice_id, contract_id, ...detailFields } = action.payload;
        
        const mainResponse = yield call(addContractUnloadingApi, {
            contract_loading_id,
            contract_id,
            invoice_id,
            destination_location: 'Warehouse',
            unloading_status: 'pending'
        });

        const unloadingId = mainResponse.contractUnloading?.id;
        if (!unloadingId) {
            throw new Error('Unloading ID missing from main record response');
        }

        let preWeightTicketUrl = null;
        let preQualityReportUrl = null;

        if (detailFields.preWeightTicket) {
            preWeightTicketUrl = yield call(uploadFileToR2, detailFields.preWeightTicket, 'pre_unloading', contract_id);
        }
        if (detailFields.preQualityReport) {
            preQualityReportUrl = yield call(uploadFileToR2, detailFields.preQualityReport, 'pre_unloading', contract_id);
        }

        const preDetailPayload = {
            pre_claim_quality_report: preQualityReportUrl,
            pre_claim_weight_scale_ticket: preWeightTicketUrl,
            remarks: detailFields.remarks || '',
            accept_pre_loading_reports: detailFields.accept_pre_loading_reports || 'accepted'
        };

        const response = yield call(addPreUnloadingDetailApi, unloadingId, preDetailPayload);
        yield put(submitPreUnloadingDataSuccess({ unloading: mainResponse.contractUnloading, message: response.message }));
    } catch (error) {
        console.error('Submit Pre-Unloading Data Saga Error:', error);
        yield put(submitPreUnloadingDataFailure(getErrorMessage(error)));
    }
}

// Single Pre-Unloading Detail
function* addPreUnloadingDetailSaga(action) {
    try {
        const { id, data } = action.payload;
        const response = yield call(addPreUnloadingDetailApi, id, data);
        yield put(addPreUnloadingDetailSuccess(response));
    } catch (error) {
        console.error('Add Pre-Unloading Detail Saga Error:', error);
        yield put(addPreUnloadingDetailFailure(getErrorMessage(error)));
    }
}

// Interim Report
function* addInterimReportSaga(action) {
    try {
        const { id, data } = action.payload;
        const response = yield call(addInterimReportApi, id, data);
        yield put(addInterimReportSuccess(response));
    } catch (error) {
        console.error('Add Interim Report Saga Error:', error);
        yield put(addInterimReportFailure(getErrorMessage(error)));
    }
}

// Post-Unloading Detail (Stage A)
function* addPostUnloadingDetailSaga(action) {
    try {
        const { id, data } = action.payload;

        let finalData;
        if (data.commodities) {
            finalData = data;
        } else {
            let postQualityReportUrl = null;
            let postWeightTicketUrl = null;

            if (data.postQualityReport) {
                postQualityReportUrl = yield call(uploadFileToR2, data.postQualityReport, 'post_unloading');
            }
            if (data.postWeightTicket) {
                postWeightTicketUrl = yield call(uploadFileToR2, data.postWeightTicket, 'post_unloading');
            }

            finalData = {
                post_claim_quality_report: postQualityReportUrl,
                post_claim_weight_scale_ticket: postWeightTicketUrl,
                remarks: data.remarks || '',
                accept_post_loading_reports: data.accept_post_loading_reports || 'accepted'
            };
        }
 
        const response = yield call(addPostUnloadingDetailApi, id, finalData);
        yield put(addPostUnloadingDetailSuccess(response));
        yield put(fetchPostUnloadingDetailRequest(id));
    } catch (error) {
        console.error('Add Post-Unloading Detail Saga Error:', error);
        yield put(addPostUnloadingDetailFailure(getErrorMessage(error)));
    }
}

// Fetch Post Unloading Detail Saga
function* fetchPostUnloadingDetailSaga(action) {
    try {
        const id = action.payload;
        const response = yield call(getPostUnloadingDetailApi, id);
        yield put(fetchPostUnloadingDetailSuccess(response));
    } catch (error) {
        console.error('Fetch Post-Unloading Detail Saga Error:', error);
        yield put(fetchPostUnloadingDetailFailure(getErrorMessage(error)));
    }
}

// Submit Liability Choice Saga
function* submitLiabilityChoiceSaga(action) {
    try {
        const { id, choiceData } = action.payload;
        const response = yield call(submitPostUnloadingLiabilityChoiceApi, id, choiceData);
        yield put(submitLiabilityChoiceSuccess(response));
        yield put(fetchPostUnloadingDetailRequest(id));
    } catch (error) {
        console.error('Submit Liability Choice Saga Error:', error);
        yield put(submitLiabilityChoiceFailure(getErrorMessage(error)));
    }
}

// Submit Final Report (Stage B) Saga
function* submitFinalReportSaga(action) {
    try {
        const { id, contractId, data } = action.payload;

        let weightTicketUrl = null;
        let qualityReportUrl = null;
        let deductionSheetUrl = null;

        if (data.weightFile) {
            console.log('[R2 Upload] Uploading Final Weight Scale Ticket to R2...');
            weightTicketUrl = yield call(uploadFileToR2, data.weightFile, 'post_unloading', contractId);
        }
        if (data.qualityFile) {
            console.log('[R2 Upload] Uploading Final Quality Report to R2...');
            qualityReportUrl = yield call(uploadFileToR2, data.qualityFile, 'post_unloading', contractId);
        }
        if (data.deductionFile) {
            console.log('[R2 Upload] Uploading Deduction Sheet to R2...');
            deductionSheetUrl = yield call(uploadFileToR2, data.deductionFile, 'post_unloading', contractId);
        }

        const claimHeadsPayload = [];
        for (const head of data.claimHeads) {
            let supportingKey = null;
            if (head.supportingFile) {
                console.log(`[R2 Upload] Uploading supporting file for claim head: ${head.claim_head_code}`);
                supportingKey = yield call(uploadFileToR2, head.supportingFile, 'post_unloading', contractId);
            }
            claimHeadsPayload.push({
                claim_head_code: head.claim_head_code,
                claim_head_name: head.claim_head_name,
                claim_amount: parseFloat(head.claim_amount) || 0,
                basis_for_claim: head.basis_for_claim || '',
                supporting_documents: supportingKey || head.supporting_documents || null,
            });
        }

        const finalData = {
            final_weight_scale_ticket: weightTicketUrl,
            final_quality_report: qualityReportUrl,
            deduction_discount_calculation: deductionSheetUrl,
            claim_heads: claimHeadsPayload,
        };

        const response = yield call(submitPostUnloadingFinalReportApi, id, finalData);
        yield put(submitFinalReportSuccess(response));
        yield put(fetchPostUnloadingDetailRequest(id));
    } catch (error) {
        console.error('Submit Final Report Saga Error:', error);
        yield put(submitFinalReportFailure(getErrorMessage(error)));
    }
}

// Submit Claim Head Decision Saga
function* submitClaimHeadDecisionSaga(action) {
    try {
        const { id, headId, responseData } = action.payload;
        const response = yield call(submitPostUnloadingClaimHeadResponseApi, id, headId, responseData);
        yield put(submitClaimHeadResponseSuccess(response));
        yield put(fetchPostUnloadingDetailRequest(id));
    } catch (error) {
        console.error('Submit Claim Head Decision Saga Error:', error);
        yield put(submitClaimHeadResponseFailure(getErrorMessage(error)));
    }
}

// Add Rejected Consignment
function* addRejectedConsignmentSaga(action) {
    try {
        const { id, contractId, data } = action.payload;

        let videoUrl = null;
        let qualityUrl = null;
        let settlementUrl = null;

        if (data.videoFile) {
            console.log('Uploading Rejection Sampling Video...');
            videoUrl = yield call(uploadFileToR2, data.videoFile, 'rejection', contractId);
        }
        if (data.qualityFile) {
            console.log('Uploading Rejection Quality Report...');
            qualityUrl = yield call(uploadFileToR2, data.qualityFile, 'rejection', contractId);
        }
        if (data.settlementFile) {
            console.log('Uploading Rejection Settlement Sheet...');
            settlementUrl = yield call(uploadFileToR2, data.settlementFile, 'rejection', contractId);
        }

        const finalData = {
            reason_for_rejection: data.reason_for_rejection,
            remarks: data.remarks || '',
            ...(data.settlement_amount_for_non_delivery && { settlement_amount_for_non_delivery: parseFloat(data.settlement_amount_for_non_delivery) }),
            ...(data.rejection_date && { rejection_date: data.rejection_date }),
            sampling_video: videoUrl,
            quality_report: qualityUrl,
            settlement_calculation: settlementUrl
        };
 
        const response = yield call(addRejectedConsignmentApi, id, finalData);
        yield put(addRejectedConsignmentSuccess(response));
        yield put(fetchRejectedConsignmentsRequest(id));
    } catch (error) {
        console.error('Add Rejected Consignment Saga Error:', error);
        yield put(addRejectedConsignmentFailure(getErrorMessage(error)));
    }
}

// Fetch All Rejections Saga
function* fetchRejectedConsignmentsSaga(action) {
    try {
        const id = action.payload;
        const response = yield call(getRejectedConsignmentsApi, id);
        yield put(fetchRejectedConsignmentsSuccess(response));
    } catch (error) {
        console.error('Fetch Rejections Saga Error:', error);
        yield put(fetchRejectedConsignmentsFailure(getErrorMessage(error)));
    }
}

// Submit Seller Rejection Response Saga
function* submitRejectConsignmentSellerResponseSaga(action) {
    try {
        const { id, rejectionId, responseData } = action.payload;
        const response = yield call(submitRejectConsignmentSellerResponseApi, id, rejectionId, responseData);
        yield put(submitRejectConsignmentSellerResponseSuccess(response));
        yield put(fetchRejectedConsignmentsRequest(id));
    } catch (error) {
        console.error('Submit Rejection Seller Response Saga Error:', error);
        yield put(submitRejectConsignmentSellerResponseFailure(getErrorMessage(error)));
    }
}

// Submit Buyer Rejection Revision Saga
function* submitRejectConsignmentBuyerRevisionSaga(action) {
    try {
        const { id, rejectionId, contractId, data } = action.payload;

        let revisedCalcUrl = null;
        if (data.revisedFile) {
            console.log('Uploading Buyer Revised Calculation to R2...');
            revisedCalcUrl = yield call(uploadFileToR2, data.revisedFile, 'rejection', contractId);
        }

        const finalData = {
            revised_settlement_amount: parseFloat(data.revised_settlement_amount),
            revised_settlement_calculation: revisedCalcUrl || data.revised_settlement_calculation
        };

        const response = yield call(submitRejectConsignmentBuyerRevisionApi, id, rejectionId, finalData);
        yield put(submitRejectConsignmentBuyerRevisionSuccess(response));
        yield put(fetchRejectedConsignmentsRequest(id));
    } catch (error) {
        console.error('Submit Rejection Buyer Revision Saga Error:', error);
        yield put(submitRejectConsignmentBuyerRevisionFailure(getErrorMessage(error)));
    }
}

// Submit Seller Response (Interim)
function* submitSellerResponseSaga(action) {
    try {
        const { id, reportId, data } = action.payload;
        const response = yield call(submitSellerResponseApi, id, reportId, data);
        yield put(submitSellerResponseSuccess(response));
        yield put(fetchAllUnloadingsRequest());
    } catch (error) {
        console.error('Submit Seller Response Saga Error:', error);
        yield put(submitSellerResponseFailure(getErrorMessage(error)));
    }
}

// Submit Pre-Unloading Seller Response
function* submitPreUnloadingSellerResponseSaga(action) {
    try {
        const { id, data } = action.payload;
        const response = yield call(submitPreUnloadingSellerResponseApi, id, data);
        yield put(submitPreUnloadingSellerResponseSuccess(response));
        yield put(fetchAllUnloadingsRequest());
    } catch (error) {
        console.error('Submit Pre-Unloading Seller Response Saga Error:', error);
        yield put(submitPreUnloadingSellerResponseFailure(getErrorMessage(error)));
    }
}

// Fetch All Unloadings
function* fetchAllUnloadingsSaga() {
    try {
        const response = yield call(getAllUnloadingsApi);
        yield put(fetchAllUnloadingsSuccess(response));
    } catch (error) {
        console.error('Fetch All Unloadings Saga Error:', error);
        yield put(fetchAllUnloadingsFailure(getErrorMessage(error)));
    }
}

// Upload Sampling Video
function* uploadSamplingVideoSaga(action) {
    try {
        const { id, reportId, type, video } = action.payload;
        let response;
        if (type === 'pre') {
            response = yield call(uploadPreUnloadingVideoApi, id, video);
        } else {
            response = yield call(uploadInterimVideoApi, id, reportId, video);
        }
        yield put(uploadSamplingVideoSuccess(response));
    } catch (error) {
        console.error('Upload Sampling Video Saga Error:', error);
        yield put(uploadSamplingVideoFailure(getErrorMessage(error)));
    }
}

export default function* unloadingSaga() {
    yield all([
        takeLatest(searchLoadingRecordsRequest.type, searchLoadingRecordsSaga),
        takeLatest(createContractUnloadingRequest.type, createContractUnloadingSaga),
        takeLatest(submitPreUnloadingDataRequest.type, submitPreUnloadingDataSaga),
        takeLatest(addPreUnloadingDetailRequest.type, addPreUnloadingDetailSaga),
        takeLatest(addInterimReportRequest.type, addInterimReportSaga),
        takeLatest(addPostUnloadingDetailRequest.type, addPostUnloadingDetailSaga),
        takeLatest(fetchPostUnloadingDetailRequest.type, fetchPostUnloadingDetailSaga),
        takeLatest(submitLiabilityChoiceRequest.type, submitLiabilityChoiceSaga),
        takeLatest(submitFinalReportRequest.type, submitFinalReportSaga),
        takeLatest(submitClaimHeadResponseRequest.type, submitClaimHeadDecisionSaga),
        takeLatest(addRejectedConsignmentRequest.type, addRejectedConsignmentSaga),
        takeLatest(fetchRejectedConsignmentsRequest.type, fetchRejectedConsignmentsSaga),
        takeLatest(submitRejectConsignmentSellerResponseRequest.type, submitRejectConsignmentSellerResponseSaga),
        takeLatest(submitRejectConsignmentBuyerRevisionRequest.type, submitRejectConsignmentBuyerRevisionSaga),
        takeLatest(fetchAllUnloadingsRequest.type, fetchAllUnloadingsSaga),
        takeLatest(submitSellerResponseRequest.type, submitSellerResponseSaga),
        takeLatest(submitPreUnloadingSellerResponseRequest.type, submitPreUnloadingSellerResponseSaga),
        takeLatest(uploadSamplingVideoRequest.type, uploadSamplingVideoSaga),
    ]);
}
