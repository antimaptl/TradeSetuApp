import { combineReducers } from "redux";

// Front
import Layout from "./layout/reducer";

// Authentication
import Login from "./auth/login/reducer";
import Account from "./auth/register/reducer";
import ForgetPassword from "./auth/forgetpwd/reducer";
import Profile from "./auth/profile/reducer";

// Add User Module
import CompanyUser from "./User/addUser/reducer";
// All Users Module
import AllUsers from "./User/allUser/reducer";
// User Profile Module
import UserProfile from "./User/userProfile/reducer";
// Add Entity Module
import AddEntity from "./Entities/addEntity/reducer";
// All Entities Module
import AllEntities from "./Entities/allEntity/reducer";
// Add Commodity Module
import Commodity from "./Commodity/addCommodity/reducer";
// All Commodities Module
import AllCommodities from "./Commodity/allCommodity/reducer";
// Party Module
import Party from "./Party/addParty/reducer";
// All Parties Module
import AllParties from "./Party/allParty/reducer";
// Create New Contract Module
import CreateNewContract from "./Contract/createNewContract/reducer";
// All Contracts Module
import AllContracts from "./Contract/allContracts/reducer";
// Cancel Contract Module
import CancelContract from "./Contract/cancelContract/reducer";
// Amend Contract Module
import AmendContract from "./Contract/amendContract/reducer";
// Send New Invoice Module
import SendNewInvoice from "./Invoice/SendNewInvoice/reducer";
// All Invoice Module
import AllInvoice from "./Invoice/AllInvoice/reducer";
// Amend Invoice Module
import AmendInvoice from "./Invoice/AmendInvoice/reducer";
// Cancel Invoice Module
import CancelInvoice from "./Invoice/CancelInvoice/reducer";
// Quality and Rebate Module
import QualityRebate from "./QualityAndRebate/AddQualityAndRebate/reducer";
import AllQualityRebateSchedules from "./QualityAndRebate/AllQualityAndRebate/reducer";
// Upload Module
import UploadPresign from "./Upload/Presign/reducer";
import UploadDownloadUrl from "./Upload/DownloadUrl/reducer";
import UploadDeleteFile from "./Upload/DeleteFile/reducer";
// Update New Loading Module
import UpdateNewLoading from "./LoadingAndUnloading/Loading/UpdateNewLoading/reducer";
// Update Loading Documents Module
import UpdateLoadingDocuments from "./LoadingAndUnloading/Loading/UpdateLoadingDocuments/reducer";
// Vehicle Change Module
import VehicleChange from "./LoadingAndUnloading/Loading/VehicleChange/reducer";
// All Loading Module
import AllLoadings from "./LoadingAndUnloading/Loading/AllLoading/reducer";
// All Unloading Module
import AllUnloading from "./updateUnloading/AllUnloading/reducer";
// Search Contract Loading Module
import SearchContractLoading from "./updateUnloading/SearchContractLoading/reducer";
// Contract Unloading Module
import ContractUnloading from "./updateUnloading/ContractUnloading/reducer";
// Interim Unloading Module
import InterimUnloading from "./updateUnloading/InterimUnloading/reducer";
// Post Unloading Module
import PostUnloading from "./updateUnloading/PostUnloading/reducer";
// Reject Consignment Module
import RejectConsignment from "./updateUnloading/RejectConsignment/reducer";
// Dashboard Module
import Dashboard from "./Dashboard/reducer";
// Transporter Module
import Transporter from "./Transporter/reducer";
// Transport Request Module
import TransportRequest from "./TransportRequest/reducer";
// Bilty Module
import Bilty from "./Bilty/reducer";
// Cancel Requests Module
import CancelRequests from "./ContractRequest/CancelRequests/reducer";
// Amend Requests Module
import AmendRequests from "./ContractRequest/AmendRequests/reducer";
// Contract Settlement Module
import ContractSettlement from "./ContractSettlement/reducer";

const rootReducer = combineReducers({
  // public
  Layout,
  Login,
  Account,
  ForgetPassword,
  Profile,
  CompanyUser,
  Dashboard,
  AllUsers,
  UserProfile,
  AddEntity,
  AllEntities,
  Commodity,
  AllCommodities,
  Party,
  AllParties,
  CreateNewContract,
  AllContracts,
  CancelContract,
  AmendContract,
  SendNewInvoice,
  AllInvoice,
  AmendInvoice,
  CancelInvoice,
  QualityRebate,
  AllQualityRebateSchedules,
  UploadPresign,
  UploadDownloadUrl,
  UploadDeleteFile,
  UpdateNewLoading,
  UpdateLoadingDocuments,
  VehicleChange,
  AllLoadings,
  AllUnloading,
  SearchContractLoading,
  ContractUnloading,
  InterimUnloading,
  PostUnloading,
  RejectConsignment,
  Transporter,
  TransportRequest,
  Bilty,
  CancelRequests,
  AmendRequests,
  ContractSettlement,
});

export default rootReducer;
