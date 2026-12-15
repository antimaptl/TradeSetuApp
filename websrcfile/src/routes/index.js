import React from "react";
import { Navigate } from "react-router-dom";

// Static Pages
import Home from "../pages/Static/Home";
import Services from "../pages/Static/Services";
import Contact from "../pages/Static/Contact";
import FAQ from "../pages/Static/FAQ";
import PrivacyAndPolicy from "../pages/Static/PrivacyAndPolicy";
import TermsAndConditions from "../pages/Static/TermsAndConditions";
import AboutUs from "pages/Static/AboutUs";

// Authentication related pages
import Login from "../pages/Authentication/Login";
import Logout from "../pages/Authentication/Logout";
import Register from "../pages/Authentication/Register";
import ForgetPwd from "../pages/Authentication/ForgetPassword";
import SessionManagement from "../pages/Authentication/SessionManagement";
import Profile from "../pages/Authentication/user-profile";

// Dashboard
import Dashboard from "../pages/Dashboard/index";

//Company Users
import AddUser from "pages/User/addUser"
import AllUser from "pages/User/allUser"

//Entities
import AddEntity from "pages/Entities/addEntity"
import AllEntities from "pages/Entities/allEntities"

//Commodity
import AddCommodity from "pages/Commodity/addCommodity"
import AllCommodity from "pages/Commodity/allCommodity"

//QualityAndRebate
import QualityAndRebate from "pages/QualityAndRebate/addQualityAndRebate"
import AllQualityAndRebate from "pages/QualityAndRebate/allQualityAndRebate"

 //Contract
import CreateNewContract from "pages/Contract/CreateNewContract"
import AllContracts from "pages/Contract/AllContracts"
import AmendContract from "pages/Contract/AmendContract"
import CancelContract from "pages/Contract/CancelContract"

//Contract Requests
import CancelRequests from "pages/ContractRequest/CancelRequests"
import AmendRequests from "pages/ContractRequest/AmendRequests"

//Contract Settlement
import ContractSettlementList from "pages/ContractSettlement/ContractSettlementList"
import ContractSettlementRequests from "pages/ContractSettlement/SettlementRequests"

 //Invoice
import AllInvoice from "pages/Invoice/AllInvoice"
import SendNewInvoice from "pages/Invoice/SendNewInvoice"
import AmendAnInvoice from "pages/Invoice/AmendAnInvoice"
import CancelAnInvoice from "pages/Invoice/CancelAnInvoice"

//LoadingAndUnloading
import LoadingAndUnloading from "pages/LoadingAndUnLoading/Loading"
import AllLoadings from "pages/LoadingAndUnLoading/allLoading"

//Party
import AddParty from "pages/Party/addParty"
import AllParty from "pages/Party/allParty"

//Transporter
import AddTransporter from "pages/Transporter/addTransporter"
import AllTransporters from "pages/Transporter/allTransporters"

//Transport Request
import ContractList from "pages/TransportRequest/ContractList"
import AllRequests from "pages/TransportRequest/AllRequests"

//Bilty
import AllBilty from "pages/Bilty/AllBilty"

//Update Unloading
import PreUnloadingDetails from "pages/UpdateUnloading/PreUnloadingDetails"
import RejectConsignments from "pages/UpdateUnloading/RejectConsignments"
import InterimUnloadingQualityReport from "pages/UpdateUnloading/InterimUnloadingQualityReport"
import PostUnloadingDetails from "pages/UpdateUnloading/PostUnloadingDetails"
import AllUpdateUnloading from "pages/UpdateUnloading/allUpdateUnloading";

const authProtectedRoutes = [
  { path: "/dashboard", component: <Dashboard /> },

  // Users
  { path: "/user/add", component: <AddUser /> },
  { path: "/user/all", component: <AllUser /> },

  //Entities
  { path: "/entity/add", component: <AddEntity /> },
  { path: "/entity/all", component: <AllEntities /> },

  //Commodity
  { path: "/commodity/add", component: <AddCommodity /> },
  { path: "/commodity/all", component: <AllCommodity /> },

  //Quality And Rebate
  { path: "/quality-rebate/add", component: <QualityAndRebate /> },
  { path: "/quality-rebate/all", component: <AllQualityAndRebate /> },
  { path: "/quality-rebate", component: <AllQualityAndRebate /> },

  //Contract
  { path: "/contracts", component: <AllContracts /> },
  { path: "/contract/create", component: <CreateNewContract /> },
  { path: "/contract/amend", component: <AmendContract /> },
  { path: "/contract/cancel", component: <CancelContract/> },

  //Contract Requests
  { path: "/contract-requests/cancel", component: <CancelRequests /> },
  { path: "/contract-requests/amend", component: <AmendRequests /> },

  //Contract Settlement
  { path: "/contract-settlement", component: <ContractSettlementList /> },
  { path: "/contract-settlement/requests", component: <ContractSettlementRequests /> },

  //Invoice
  { path: "/invoice/all", component: <AllInvoice /> },
  { path: "/invoice/new", component: <SendNewInvoice /> },
  { path: "/invoice/amend", component: <AmendAnInvoice /> },
  { path: "/invoice/cancel", component: <CancelAnInvoice/> },

  //Loading And Unloading
  { path: "/loading/add", component: <LoadingAndUnloading /> },
  { path: "/loading/all", component: <AllLoadings /> },

  //Party
  { path: "/party/add", component: <AddParty /> },
  { path: "/party/all", component: <AllParty /> },

  //Transporter
  { path: "/transporter/add", component: <AddTransporter /> },
  { path: "/transporter/all", component: <AllTransporters /> },


  //Transport Request
  { path: "/transport-request", component: <ContractList /> },
  { path: "/transport-request/all", component: <AllRequests /> },

  //Bilty
  { path: "/bilty/all", component: <AllBilty /> },

  //Session Management
  { path: "/sessions", component: <SessionManagement /> },

  //Profile
  { path: "/profile", component: <Profile /> },

   //Update Unloadnig
  { path: "/pre-unloading-deatils", component: <PreUnloadingDetails /> },
  { path: "/interim-unloading-quality-report", component: <InterimUnloadingQualityReport /> },
  { path: "/post-unloading-deatils", component: <PostUnloadingDetails /> },
  { path: "/reject-consignments", component: <RejectConsignments /> },
  { path: "/all-update-unloading", component: <AllUpdateUnloading /> },

  // this route should be at the end of all other routes
  // eslint-disable-next-line react/display-name

  {
    path: "/",
    exact: true,
    component: <Navigate to="/dashboard" />,
  },
];

const publicRoutes = [
  { path: "/login", component: <Login /> },
  { path: "/logout", component: <Logout /> },
  { path: "/forgot-password", component: <ForgetPwd /> },
  { path: "/register", component: <Register /> },
  { path: "/services", component: <Services /> },
  { path: "/contact", component: <Contact /> },
  { path: "/faq", component: <FAQ /> },
  { path: "/privacy", component: <PrivacyAndPolicy /> },
  { path: "/terms", component: <TermsAndConditions /> },
  { path: "/about-us", component: <AboutUs /> },
  { path: "/", component: <Home /> },
];

export { authProtectedRoutes, publicRoutes };
