import { call, put, takeLatest } from 'redux-saga/effects';
import {
    getCancelRequestsRequest,
    getCancelRequestsSuccess,
    getCancelRequestsFailure,
} from './cancelRequestsSlice';
import { getCancelRequestsApi } from '../../../../services/api/contract/cancelRequests/cancelRequestsApi';

/**
 * Get pending cancel requests saga
 */
function* getCancelRequestsSaga() {
    try {
        const response = yield call(getCancelRequestsApi);
        console.log('Get Cancel Requests API Response:', JSON.stringify(response.data, null, 2));

        // The response might be directly an array, or nested under 'cancellations' or 'data'
        const requests = response.data?.cancellations || response.data?.data || response.data || [];
        yield put(getCancelRequestsSuccess(requests));
    } catch (error) {
        console.error('Get Cancel Requests API Error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch cancel requests';
        yield put(getCancelRequestsFailure(errorMessage));
    }
}

export default function* cancelRequestsRootSaga() {
    yield takeLatest(getCancelRequestsRequest.type, getCancelRequestsSaga);
}
