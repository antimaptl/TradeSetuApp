import { call, put, takeLatest } from 'redux-saga/effects';
import {
    getAmendRequestsRequest,
    getAmendRequestsSuccess,
    getAmendRequestsFailure,
} from './amendRequestsSlice';
import { getAmendRequestsApi } from '../../../../services/api/contract/amendRequests/amendRequestsApi';

/**
 * Get pending amend requests saga
 */
function* getAmendRequestsSaga() {
    try {
        const response = yield call(getAmendRequestsApi);
        console.log('Get Amend Requests API Response:', JSON.stringify(response.data, null, 2));

        // The response might be directly an array, or nested under 'amendments' or 'data'
        const requests = response.data?.amendments || response.data?.data || response.data || [];
        yield put(getAmendRequestsSuccess(requests));
    } catch (error) {
        console.error('Get Amend Requests API Error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch amend requests';
        yield put(getAmendRequestsFailure(errorMessage));
    }
}

export default function* amendRequestsRootSaga() {
    yield takeLatest(getAmendRequestsRequest.type, getAmendRequestsSaga);
}
