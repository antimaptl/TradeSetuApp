import { call, put, takeLatest } from 'redux-saga/effects';
import {
    searchContractRequest,
    searchContractSuccess,
    searchContractFailure,
    amendContractRequest,
    amendContractSuccess,
    amendContractFailure,
} from './amendContractSlice';
import {
    searchContractForAmendmentApi,
    amendContractApi,
} from '../../../../services/api/contract/amendContract';

function* searchContractSaga(action) {
    try {
        const response = yield call(searchContractForAmendmentApi, action.payload);
        console.log('Search Contract API Response:', response.data);
        const contracts = response.data.contracts || response.data || [];
        yield put(searchContractSuccess(contracts));
    } catch (error) {
        console.error('Search Contract Error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.message || error.message || 'Failed to search contracts';
        yield put(searchContractFailure(errorMessage));
    }
}

function* amendContractSagaHandler(action) {
    try {
        const payload = action.payload;
        const response = yield call(amendContractApi, payload);
        console.log('Amend Contract API Response:', response.data);
        yield put(amendContractSuccess(response.data));
    } catch (error) {
        console.error('Amend Contract Error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.message || error.message || 'Failed to amend contract';
        yield put(amendContractFailure(errorMessage));
    }
}

export default function* amendContractSaga() {
    yield takeLatest(searchContractRequest.type, searchContractSaga);
    yield takeLatest(amendContractRequest.type, amendContractSagaHandler);
}
