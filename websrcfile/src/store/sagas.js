import { all, fork } from "redux-saga/effects";

//public
import AccountSaga from "./auth/register/saga";
import AuthSaga from "./auth/login/saga";
import ForgetSaga from "./auth/forgetpwd/saga";
import ProfileSaga from "./auth/profile/saga";
import LayoutSaga from "./layout/saga";
// Dashboard Module Saga
import DashboardSaga from "./Dashboard/saga";

// Add User Module Saga
import AddUserSaga from "./User/addUser/saga";
// All Users Module Saga
import AllUsersSaga from "./User/allUser/saga";
// User Profile Module Saga
import UserProfileSaga from "./User/userProfile/saga";
// Add Entity Module Saga
import AddEntitySaga from "./Entities/addEntity/saga";
// All Entities Module Saga
import AllEntitiesSaga from "./Entities/allEntity/saga";
// Add Commodity Module Saga
import CommoditySaga from "./Commodity/saga";
// All Commodities Module Saga
import AllCommoditiesSaga from "./Commodity/allCommodity/saga";
// Party Module Saga
import PartySaga from "./Party/addParty/saga";
// All Parties Module Saga
import AllPartiesSaga from "./Party/allParty/saga";
// Create New Contract Module Saga
import CreateNewContractSaga from "./Contract/createNewContract/saga";
// All Contracts Module Saga
import AllContractsSaga from "./Contract/allContracts/saga";
// Cancel Contract Module Saga
import CancelContractSaga from "./Contract/cancelContract/saga";
// Amend Contract Module Saga
import AmendContractSaga from "./Contract/amendContract/saga";
// Send New Invoice Module Saga
import SendNewInvoiceSaga from "./Invoice/SendNewInvoice/saga";
// All Invoice Module Saga
import AllInvoiceSaga from "./Invoice/AllInvoice/saga";
// Amend Invoice Module Saga
import AmendInvoiceSaga from "./Invoice/AmendInvoice/saga";
// Cancel Invoice Module Saga
import CancelInvoiceSaga from "./Invoice/CancelInvoice/saga";
// Quality and Rebate Module Saga
import QualityRebateSaga from "./QualityAndRebate/AddQualityAndRebate/saga";
import AllQualityRebateSchedulesSaga from "./QualityAndRebate/AllQualityAndRebate/saga";
// Upload Module Saga
import UploadPresignSaga from "./Upload/Presign/saga";
import UploadDownloadUrlSaga from "./Upload/DownloadUrl/saga";
import UploadDeleteFileSaga from "./Upload/DeleteFile/saga";
// Update New Loading Module Saga
import UpdateNewLoadingSaga from "./LoadingAndUnloading/Loading/UpdateNewLoading/saga";
// Update Loading Documents Module Saga
import UpdateLoadingDocumentsSaga from "./LoadingAndUnloading/Loading/UpdateLoadingDocuments/saga";
// Vehicle Change Module Saga
import VehicleChangeSaga from "./LoadingAndUnloading/Loading/VehicleChange/saga";
// All Loading Module Saga
import AllLoadingsSaga from "./LoadingAndUnloading/Loading/AllLoading/saga";
// All Unloading Module Saga
import AllUnloadingSaga from "./updateUnloading/AllUnloading/saga";
// Search Contract Loading Module Saga
import SearchContractLoadingSaga from "./updateUnloading/SearchContractLoading/saga";
// Contract Unloading Module Saga
import ContractUnloadingSaga from "./updateUnloading/ContractUnloading/saga";
// Interim Unloading Module Saga
import InterimUnloadingSaga from "./updateUnloading/InterimUnloading/saga";
// Post Unloading Module Saga
import PostUnloadingSaga from "./updateUnloading/PostUnloading/saga";
// Reject Consignment Module Saga
import RejectConsignmentSaga from "./updateUnloading/RejectConsignment/saga";
// Transporter Module Saga
import TransporterSaga from "./Transporter/saga";
// Transport Request Module Saga
import TransportRequestSaga from "./TransportRequest/saga";
// Bilty Module Saga
import BiltySaga from "./Bilty/saga";
// Cancel Requests Module Saga
import CancelRequestsSaga from "./ContractRequest/CancelRequests/saga";
// Amend Requests Module Saga
import AmendRequestsSaga from "./ContractRequest/AmendRequests/saga";
// Contract Settlement Module Saga
import ContractSettlementSaga from "./ContractSettlement/saga";

export default function* rootSaga() {
  yield all([
    //public
    fork(AccountSaga),
    fork(AuthSaga),
    fork(ForgetSaga),
    fork(ProfileSaga),
    fork(LayoutSaga),
    fork(DashboardSaga),
    fork(AddUserSaga),
    fork(AllUsersSaga),
    fork(UserProfileSaga),
    fork(AddEntitySaga),
    fork(AllEntitiesSaga),
    fork(CommoditySaga),
    fork(AllCommoditiesSaga),
    fork(PartySaga),
    fork(AllPartiesSaga),
    fork(CreateNewContractSaga),
    fork(AllContractsSaga),
    fork(CancelContractSaga),
    fork(AmendContractSaga),
    fork(SendNewInvoiceSaga),
    fork(AllInvoiceSaga),
    fork(AmendInvoiceSaga),
    fork(CancelInvoiceSaga),
    fork(QualityRebateSaga),
    fork(AllQualityRebateSchedulesSaga),
    fork(UploadPresignSaga),
    fork(UploadDownloadUrlSaga),
    fork(UploadDeleteFileSaga),
    fork(UpdateNewLoadingSaga),
    fork(UpdateLoadingDocumentsSaga),
    fork(VehicleChangeSaga),
    fork(AllLoadingsSaga),
    fork(AllUnloadingSaga),
    fork(SearchContractLoadingSaga),
    fork(ContractUnloadingSaga),
    fork(InterimUnloadingSaga),
    fork(PostUnloadingSaga),
    fork(RejectConsignmentSaga),
    fork(TransporterSaga),
    fork(TransportRequestSaga),
    fork(BiltySaga),
    fork(CancelRequestsSaga),
    fork(AmendRequestsSaga),
    fork(ContractSettlementSaga),
  ]);
}
