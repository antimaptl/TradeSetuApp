import { all } from 'redux-saga/effects';
import authSaga from '../slices/auth/authSaga';
import loginSaga from '../slices/auth/login/loginSaga';
import logoutSaga from '../slices/auth/logout/logoutSaga';
import registerSaga from '../slices/auth/register/registerSaga';
import userSaga from '../slices/account/userSaga';
import addEntitySaga from '../slices/entity/addEntity/addEntitySaga';
import { watchAllEntity } from '../slices/entity/allEntity/allEntitySaga';
import addUserSaga from '../slices/user/addUser/addUserSaga';
import { watchAllUser } from '../slices/user/allUser/allUserSaga';
import addCommoditySaga from '../slices/commodity/addCommodity/addCommoditySaga';
import genericCommoditySaga from '../slices/commodity/genericCommodity/genericCommoditySaga';
import { watchAllCommodity } from '../slices/commodity/allCommodity/allCommoditySaga';
import addPartySaga from '../slices/party/addParty/addPartySaga';
import { default as allPartySaga } from '../slices/party/allParty/allPartySaga';
import { default as addQualityandRebateSaga } from '../slices/QualityandRebate/addQualityandRebate/addQualityandRebateSaga';
import { default as allQualityandRebateSaga } from '../slices/QualityandRebate/allQualityandRebate/allQualityandRebateSaga';
import { default as createNewContractSaga } from '../slices/contract/createNewContract/createNewContractSaga';
import { default as allContractSaga } from '../slices/contract/allContract/allContractSaga';
import { default as contractDetailsSaga } from '../slices/contract/contractDetails/contractDetailsSaga';
import { default as sendNewInvoiceSaga } from '../slices/invoice/sendNewInvoice/sendNewInvoiceSaga';
import { default as sendNewInvoiceDetailsSaga } from '../slices/invoice/sendNewInvoiceDetails/sendNewInvoiceDetailsSaga';
import { default as sendInvoiceSaga } from '../slices/invoice/addInvoice/sendInvoiceSaga';
import { default as cancelInvoiceSaga } from '../slices/invoice/cancelInvoice/cancelInvoiceSaga';
import { watchAmendInvoice } from '../slices/invoice/amendInvoice/amendInvoiceSaga';
import { default as loadingAndUnloadingSaga } from '../slices/LoadingAndUnloading/loadingSaga';
import { default as unloadingSaga } from '../slices/LoadingAndUnloading/Unloading/unloadingSaga';
import { default as amendContractSaga } from '../slices/contract/amendContract/amendContractSaga';
import { default as cancelContractSaga } from '../slices/contract/cancelContract/cancelContractSaga';
import { default as cancelRequestsSaga } from '../slices/contract/cancelRequests/cancelRequestsSaga';
import { default as amendRequestsSaga } from '../slices/contract/amendRequests/amendRequestsSaga';
import { default as contractSettlementSaga } from '../slices/contract/contractSettlement/contractSettlementSaga';
import { default as invoiceSaga } from '../slices/invoice/invoiceSaga';
import transporterSaga from '../slices/transporter/transporterSaga';

/**
 * Root Saga
 * Combines all sagas from different slices
 */
export default function* rootSaga() {
  yield all([
    authSaga(),
    loginSaga(),
    logoutSaga(),
    registerSaga(),
    userSaga(),
    addEntitySaga(),
    watchAllEntity(),
    addUserSaga(),
    watchAllUser(),
    addCommoditySaga(),
    genericCommoditySaga(),
    watchAllCommodity(),
    addPartySaga(),
    allPartySaga(),
    addQualityandRebateSaga(),
    allQualityandRebateSaga(),
    createNewContractSaga(),
    allContractSaga(),
    contractDetailsSaga(),
    sendNewInvoiceSaga(),
    sendNewInvoiceDetailsSaga(),
    sendInvoiceSaga(),
    cancelInvoiceSaga(),
    watchAmendInvoice(),
    loadingAndUnloadingSaga(),
    unloadingSaga(),
    amendContractSaga(),
    cancelContractSaga(),
    cancelRequestsSaga(),
    amendRequestsSaga(),
    contractSettlementSaga(),
    invoiceSaga(),
    transporterSaga(),
    // Add more sagas here as needed
  ]);
}
