import { call, put, takeLatest } from 'redux-saga/effects';
import {
    proposeSettlementRequest,
    proposeSettlementSuccess,
    proposeSettlementFailure,
    getSettlementRequestsRequest,
    getSettlementRequestsSuccess,
    getSettlementRequestsFailure,
    respondSettlementRequest,
    respondSettlementSuccess,
    respondSettlementFailure,
    cancelSettlementRequest,
    cancelSettlementSuccess,
    cancelSettlementFailure,
} from './contractSettlementSlice';
import { 
    proposeSettlementApi, 
    getSettlementRequestsApi,
    respondSettlementApi,
    cancelSettlementApi
} from '../../../../services/api/contract/contractSettlement/contractSettlementApi';

function* proposeSettlementSagaHandler(action) {
    try {
        const response = yield call(proposeSettlementApi, action.payload);
        console.log('Propose Settlement API Response:', response.data);
        
        yield put(proposeSettlementSuccess(response.data));
    } catch (error) {
        console.error('Propose Settlement Error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.message || (error.response?.data?.error || error.message || 'Failed to propose settlement');
        yield put(proposeSettlementFailure(errorMessage));
    }
}

function* getSettlementRequestsSagaHandler() {
    try {
        const response = yield call(getSettlementRequestsApi);
        console.log('Get Settlement Requests API Response:', JSON.stringify(response.data, null, 2));
        
        const requests = response.data.data || response.data.settlements || response.data || [];
        yield put(getSettlementRequestsSuccess(requests));
    } catch (error) {
        console.error('Get Settlement Requests Error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch settlement requests';
        yield put(getSettlementRequestsFailure(errorMessage));
    }
}

function* respondSettlementSagaHandler(action) {
    try {
        const { id, data } = action.payload;
        const response = yield call(respondSettlementApi, id, data);
        console.log('Respond Settlement API Response:', response.data);
        
        yield put(respondSettlementSuccess(response.data));
        // Refresh list
        yield put(getSettlementRequestsRequest());
    } catch (error) {
        console.error('Respond Settlement Error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.message || (error.response?.data?.error || error.message || 'Failed to respond to settlement');
        yield put(respondSettlementFailure(errorMessage));
    }
}

function* cancelSettlementSagaHandler(action) {
    try {
        const id = typeof action.payload === 'object' ? action.payload.id : action.payload;
        const response = yield call(cancelSettlementApi, id);
        console.log('Cancel Settlement API Response:', response.data);
        
        yield put(cancelSettlementSuccess(response.data));
        // Refresh list
        yield put(getSettlementRequestsRequest());
    } catch (error) {
        console.error('Cancel Settlement Error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.message || (error.response?.data?.error || error.message || 'Failed to cancel settlement');
        yield put(cancelSettlementFailure(errorMessage));
    }
}

export default function* contractSettlementSaga() {
    yield takeLatest(proposeSettlementRequest.type, proposeSettlementSagaHandler);
    yield takeLatest(getSettlementRequestsRequest.type, getSettlementRequestsSagaHandler);
    yield takeLatest(respondSettlementRequest.type, respondSettlementSagaHandler);
    yield takeLatest(cancelSettlementRequest.type, cancelSettlementSagaHandler);
}
