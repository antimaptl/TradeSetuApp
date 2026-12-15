import axios from "axios";
import { del, get, post, put, postWithoutSpread, axiosApi } from "./api_helper";
import * as url from "./url_helper";

// Gets the logged in user data from local session
const getLoggedInUser = () => {
  const user = localStorage.getItem("user");
  if (user) return JSON.parse(user);
  return null;
};

//is user is logged in
const isUserAuthenticated = () => {
  return getLoggedInUser() !== null;
};

// Register Method
const postFakeRegister = data => {
  return axios
    .post(url.POST_FAKE_REGISTER, data)
    .then(response => {
      if (response.status >= 200 || response.status <= 299) return response.data;
      throw response.data;
    })
    .catch(err => {
      let message;
      if (err.response && err.response.status) {
        switch (err.response.status) {
          case 404:
            message = "Sorry! the page you are looking for could not be found";
            break;
          case 500:
            message =
              "Sorry! something went wrong, please contact our support team";
            break;
          case 401:
            message = "Invalid credentials";
            break;
          default:
            message = err[1];
            break;
        }
      }
      throw message;
    });
};

// Login Method
const postFakeLogin = data => post(url.POST_FAKE_LOGIN, data);

// postForgetPwd
const postFakeForgetPwd = data => post(url.POST_FAKE_PASSWORD_FORGET, data);

// Edit profile
const postJwtProfile = data => post(url.POST_EDIT_JWT_PROFILE, data);

const postFakeProfile = data => post(url.POST_EDIT_PROFILE, data);

// Register Method

/*
const postJwtRegister = (url, data) => {
  return axios
    .post(url, data)
    .then(response => {
      if (response.status >= 200 || response.status <= 299) return response.data;
      throw response.data;
    })
    .catch(err => {
      var message;
      if (err.response && err.response.status) {
        switch (err.response.status) {
          case 404:
            message = "Sorry! the page you are looking for could not be found";
            break;
          case 500:
            message =
              "Sorry! something went wrong, please contact our support team";
            break;
          case 401:
            message = "Invalid credentials";
            break;
          default:
            message = err[1];
            break;
        }
      }
      throw message;
    });
};

*/

// JWT Register Method
const postJwtRegister = data => post(url.POST_JWT_REGISTER, data);

// JWT Login Method (with HttpOnly cookie support)
const postJwtLogin = async data => {
  const response = await axios.post(url.POST_JWT_LOGIN, data, {
    withCredentials: true, // IMPORTANT: Send and receive HttpOnly cookies
  });
  return response.data;
};

// JWT Refresh Token (uses HttpOnly cookie)
const postJwtRefreshToken = async () => {
  const response = await axios.post(url.POST_JWT_REFRESH_TOKEN, {}, {
    withCredentials: true, // IMPORTANT: Send HttpOnly cookie
  });
  return response.data;
};

// JWT Logout (clears HttpOnly cookie)
const postJwtLogout = async () => {
  const response = await axios.post(url.POST_JWT_LOGOUT, {}, {
    withCredentials: true, // IMPORTANT: Send HttpOnly cookie
  });
  return response.data;
};

// JWT Get Active Sessions
const getJwtActiveSessions = () => get(url.GET_JWT_SESSIONS);

// JWT Revoke All Sessions (logout from all devices)
const postJwtRevokeAllSessions = () => post(url.POST_JWT_REVOKE_ALL_SESSIONS, {});

// JWT Add Company User
const postJwtAddCompanyUser = data => post(url.POST_JWT_ADD_COMPANY_USER, data);

// JWT Get Company Users
const getJwtCompanyUsers = () => get(url.GET_JWT_COMPANY_USERS);

// JWT Update Company User
const putJwtUpdateCompanyUser = (userId, data) => put(`${url.PUT_JWT_UPDATE_COMPANY_USER}/${userId}`, data);

// JWT Delete Company User
const deleteJwtCompanyUser = userId => del(`${url.DELETE_JWT_COMPANY_USER}/${userId}`);

// JWT Get User Profile
const getJwtUserProfile = () => get(url.GET_JWT_USER_PROFILE);

// JWT Update User Profile
const putJwtUpdateUserProfile = data => put(url.PUT_JWT_UPDATE_USER_PROFILE, data);

// JWT Change Password
const putJwtChangePassword = data => put(url.PUT_JWT_CHANGE_PASSWORD, data);

// JWT Add Entity
const postJwtAddEntity = data => post(url.POST_ADD_ENTITY, data);

// JWT Get All Entities
const getJwtAllEntities = () => get(url.GET_ALL_ENTITIES);

// JWT Update Entity
const putJwtUpdateEntity = (id, data) => put(`${url.PUT_UPDATE_ENTITY}/${id}`, data);

// JWT Delete Entity
const deleteJwtEntity = id => del(`${url.DELETE_ENTITY}/${id}`);

// JWT Get Generic Commodity List
const getJwtGenericCommodityList = () => get(url.GET_GENERIC_COMMODITY_LIST);

// JWT Add User Commodity
const postJwtUserCommodity = data => post(url.POST_USER_COMMODITY, data);

// JWT Get All User Commodities
const getJwtAllUserCommodities = () => get(url.GET_ALL_USER_COMMODITIES);

// JWT Update User Commodity
const putJwtUpdateUserCommodity = commodity => put(`${url.PUT_UPDATE_USER_COMMODITY}/${commodity.id}`, commodity);

// JWT Update Category
const putJwtUpdateCategory = (categoryId, data) => put(`${url.PUT_UPDATE_CATEGORY}/${categoryId}`, data);

// JWT Update Subcategory
const putJwtUpdateSubcategory = (subcategoryId, data) => put(`${url.PUT_UPDATE_SUBCATEGORY}/${subcategoryId}`, data);

// JWT Update Variety
const putJwtUpdateVariety = (varietyId, data) => put(`${url.PUT_UPDATE_VARIETY}/${varietyId}`, data);

// JWT Delete User Commodity
const deleteJwtUserCommodity = id => del(`${url.DELETE_USER_COMMODITY}/${id}`);

// JWT Party Search (use entity search with all=true)
const getJwtSearchParty = query => get(`${url.GET_PARTY_SEARCH}?all=true&q=${encodeURIComponent(query)}`);

// JWT Add Party
const postJwtAddParty = data => post(url.POST_ADD_PARTY, data);

// JWT Get All Parties
const getJwtAllParties = (status = null) => {
  // Use special endpoint for 'pending' status
  if (status === 'pending') {
    console.log('Helper: Calling API endpoint:', url.GET_PENDING_PARTIES);
    return get(url.GET_PENDING_PARTIES);
  }
  
  const params = status ? `?status=${status}` : '';
  const endpoint = `${url.GET_ALL_PARTIES}${params}`;
  console.log('Helper: Calling API endpoint:', endpoint);
  return get(endpoint);
};

// JWT Get Pending Parties (kept for backward compatibility)
const getJwtPendingParties = () => {
  return get(url.GET_PENDING_PARTIES);
};

// JWT Update Party
const putJwtUpdateParty = (partyId, data) => put(`${url.UPDATE_PARTY}/${partyId}`, data);

// JWT Delete Party
const deleteJwtParty = partyId => del(`${url.DELETE_PARTY}/${partyId}`);

// JWT Update Party Status
const putJwtUpdatePartyStatus = (partyId, status) => put(`${url.UPDATE_PARTY_STATUS}/${partyId}`, { status });

// JWT Approve Party
const putJwtApproveParty = (partyId) => {
  const endpoint = url.APPROVE_PARTY.replace(':id', partyId);
  return put(endpoint, {});
};

// JWT Deny Party
const putJwtDenyParty = (partyId) => {
  const endpoint = url.DENY_PARTY.replace(':id', partyId);
  return put(endpoint, {});
};

// JWT Inactive Party
const putJwtInactiveParty = (partyId) => {
  const endpoint = url.INACTIVE_PARTY.replace(':id', partyId);
  return put(endpoint, {});
};

// JWT Reactivate Party
const putJwtReactivateParty = (partyId) => {
  const endpoint = url.REACTIVATE_PARTY.replace(':id', partyId);
  return put(endpoint, {});
};

// JWT Create Contract
const postJwtCreateContract = data => post(url.POST_CREATE_CONTRACT, data);

// JWT Contract Amendment (new endpoint)
const postJwtContractAmendment = (amendmentData) => post(url.POST_CONTRACT_AMENDMENT, amendmentData);

// JWT Get Contract Loading By Contract ID (to check if loading has happened)
const getJwtContractLoadingByContract = (contractId) => get(url.GET_CONTRACT_LOADING_BY_CONTRACT.replace(':contract_id', contractId));

// JWT Post Contract Cancellation Request
const postJwtContractCancellationRequest = (cancellationData) => post(url.POST_CONTRACT_CANCELLATION_REQUEST, cancellationData);

// JWT Get My Pending Cancel Requests
const getJwtMyPendingCancelRequests = () => get(url.GET_MY_PENDING_CANCEL_REQUESTS);
const getJwtCancelRequestsByContract = (id) => get(url.GET_CANCEL_REQUESTS_BY_CONTRACT.replace(":id", id));
const putJwtAcknowledgeCancellation = (payload) => put(url.PUT_ACKNOWLEDGE_CANCELLATION, payload);

// JWT Amend Requests — list + respond
const getJwtMyPendingAmendRequests = () => get(url.GET_MY_PENDING_AMEND_REQUESTS);
const putJwtRespondAmendmentRequest = ({ id, action, remarks }) =>
  put(url.PUT_RESPOND_AMENDMENT_REQUEST.replace(":id", id), { action, remarks });
const getJwtCommodityDetail = (id) => get(`${url.GET_COMMODITY_DETAIL}/${id}`);
const getJwtAllContractAmendments = () => get(url.GET_ALL_CONTRACT_AMENDMENTS);

// JWT Get All Contracts
const getJwtAllContracts = () => get(url.GET_ALL_CONTRACTS);

// JWT Get All Contracts With Invoices
const getJwtAllContractsWithInvoices = () => get(url.GET_ALL_CONTRACTS_WITH_INVOICES);
const getJwtAllContractsWithInvoicesLoading = () => get(url.GET_ALL_CONTRACTS_WITH_INVOICES_LOADING);

// JWT Search Contracts
const getJwtSearchContracts = queryString => get(`${url.GET_CONTRACT_SEARCH}?${queryString}`);

// JWT Add Invoice
const postJwtAddInvoice = invoiceData => post(url.POST_ADD_INVOICE, invoiceData);

// JWT Get All Invoices
const getJwtAllInvoices = () => get(url.GET_ALL_INVOICES);

// JWT Update Invoice
const putJwtUpdateInvoice = (invoiceId, invoiceData) => put(`${url.PUT_UPDATE_INVOICE}/${invoiceId}`, invoiceData);

// JWT Delete Invoice
const deleteJwtInvoice = (invoiceId) => del(`${url.DELETE_INVOICE}/${invoiceId}`);

// JWT Add Contract Loading
const postJwtAddContractLoading = loadingData => post(url.POST_ADD_CONTRACT_LOADING, loadingData);

// JWT Update Contract Loading Documents
const putJwtUpdateContractLoadingDocuments = (loadingId, documentsData) => put(url.PUT_UPDATE_CONTRACT_LOADING_DOCUMENTS.replace(':id', loadingId), documentsData);

// JWT Vehicle Change
const postJwtVehicleChange = (loadingId, vehicleChangeData) => post(url.POST_VEHICLE_CHANGE.replace(':id', loadingId), vehicleChangeData);

// JWT Dashboard Statistics
const getJwtDashboardStats = () => {
  return get(url.GET_DASHBOARD_STATS);
};

const getJwtContractStats = () => {
  return get(url.GET_CONTRACT_STATS);
};

const getJwtPartyStats = () => {
  return get(url.GET_PARTY_STATS);
};

// JWT Search Contract Loading by Truck Number
const getJwtSearchContractLoadingByTruck = (truckNo) => get(`${url.GET_SEARCH_CONTRACT_LOADING}?truck_no=${truckNo}`);

// JWT Get All Loadings
const getAllLoadingsAPI = () => get(url.GET_ALL_LOADINGS);

// JWT Get Contract Loading Balance Report
const getJwtContractLoadingBalance = (contractId) => {
  const endpoint = url.GET_CONTRACT_LOADING_BALANCE.replace(':id', contractId);
  return get(endpoint);
};

// JWT Get All Contract Unloading
const getJwtAllContractUnloading = () => {
  return get(url.GET_ALL_CONTRACT_UNLOADING);
};

// JWT Create Contract Unloading
const postJwtCreateContractUnloading = unloadingData => {
  return post(url.POST_CREATE_CONTRACT_UNLOADING, unloadingData);
};

// JWT Get Pre-Unloading Detail
const getJwtPreUnloadingDetail = (unloadingId) => {
  const endpoint = url.GET_PRE_UNLOADING_DETAIL.replace(':id', unloadingId);
  return get(endpoint);
};

// JWT Submit Pre-Unloading (Buyer)
const postJwtSubmitPreUnloading = (unloadingId, preUnloadingData) => {
  const endpoint = url.POST_SUBMIT_PRE_UNLOADING.replace(':id', unloadingId);
  return post(endpoint, preUnloadingData);
};

// JWT Seller Response to Pre-Unloading
const postJwtPreUnloadingSellerResponse = (unloadingId, responseData) => {
  const endpoint = url.POST_PRE_UNLOADING_SELLER_RESPONSE.replace(':id', unloadingId);
  return post(endpoint, responseData);
};

// JWT Buyer Upload Sampling Video (Pre-Unloading)
const postJwtPreUnloadingSamplingVideo = (unloadingId, videoData) => {
  const endpoint = url.POST_PRE_UNLOADING_SAMPLING_VIDEO.replace(':id', unloadingId);
  return post(endpoint, videoData);
};

// JWT Submit Interim Unloading
const postJwtSubmitInterimUnloading = (unloadingId, interimData) => {
  const endpoint = url.POST_SUBMIT_INTERIM_UNLOADING.replace(':id', unloadingId);
  return post(endpoint, interimData);
};

// JWT Get All Interim Reports
const getAllJwtInterimReports = (unloadingId) => {
  const endpoint = url.GET_ALL_INTERIM_REPORTS.replace(':id', unloadingId);
  return get(endpoint);
};

// JWT Seller Response to Interim Report
const postJwtInterimReportSellerResponse = (unloadingId, reportId, responseData) => {
  const endpoint = url.POST_INTERIM_REPORT_SELLER_RESPONSE
    .replace(':id', unloadingId)
    .replace(':reportId', reportId);
  return post(endpoint, responseData);
};

// JWT Buyer Upload Sampling Video (Interim Report)
const postJwtInterimReportSamplingVideo = (unloadingId, reportId, videoData) => {
  const endpoint = url.POST_INTERIM_REPORT_SAMPLING_VIDEO
    .replace(':id', unloadingId)
    .replace(':reportId', reportId);
  return post(endpoint, videoData);
};

// JWT Submit Post Unloading
const postJwtSubmitPostUnloading = (unloadingId, postData) => {
  const endpoint = url.POST_SUBMIT_POST_UNLOADING.replace(':id', unloadingId);
  return post(endpoint, postData);
};

// JWT Get Post Unloading Detail
const getJwtPostUnloadingDetail = (unloadingId) => {
  const endpoint = url.GET_POST_UNLOADING_DETAIL.replace(':id', unloadingId);
  return get(endpoint);
};

// JWT Post Unloading Seller Response
const postJwtPostUnloadingSellerResponse = (unloadingId, responseData) => {
  const endpoint = url.POST_POST_UNLOADING_SELLER_RESPONSE.replace(':id', unloadingId);
  return post(endpoint, responseData);
};

const postJwtPostUnloadingLiabilityChoice = (unloadingId, choiceData) => {
  const endpoint = url.POST_POST_UNLOADING_SELLER_LIABILITY_CHOICE.replace(':id', unloadingId);
  return post(endpoint, choiceData);
};

const postJwtPostUnloadingFinalReport = (unloadingId, finalReportData) => {
  const endpoint = url.POST_POST_UNLOADING_FINAL_REPORT.replace(':id', unloadingId);
  return post(endpoint, finalReportData);
};

const postJwtPostUnloadingClaimHeadSellerResponse = (unloadingId, headId, responseData) => {
  const endpoint = url.POST_POST_UNLOADING_CLAIM_HEAD_SELLER_RESPONSE
    .replace(':id', unloadingId)
    .replace(':headId', headId);
  return post(endpoint, responseData);
};

// JWT Submit Reject Consignment
const postJwtSubmitRejectConsignment = (unloadingId, rejectionData) => {
  const endpoint = url.POST_SUBMIT_REJECT_CONSIGNMENT.replace(':id', unloadingId);
  return post(endpoint, rejectionData);
};

// JWT Get All Rejected Consignments
const getAllJwtRejectedConsignments = (unloadingId) => {
  const endpoint = url.GET_ALL_REJECTED_CONSIGNMENTS.replace(':id', unloadingId);
  return get(endpoint);
};

// JWT Reject Consignment Seller Response
const postJwtRejectConsignmentSellerResponse = (unloadingId, rejectionId, responseData) => {
  const endpoint = url.POST_REJECT_CONSIGNMENT_SELLER_RESPONSE.replace(':id', unloadingId).replace(':rejectionId', rejectionId);
  return post(endpoint, responseData);
};

// JWT Reject Consignment Buyer Revision
const postJwtRejectConsignmentBuyerRevision = (unloadingId, rejectionId, revisionData) => {
  const endpoint = url.POST_REJECT_CONSIGNMENT_BUYER_REVISION.replace(':id', unloadingId).replace(':rejectionId', rejectionId);
  return post(endpoint, revisionData);
};

// JWT Get Users By Entity IDs
const getJwtUsersByEntityIds = entityIds => get(`${url.GET_USERS_BY_ENTITY_IDS}?entity_ids=${entityIds}`);

// JWT Get Categories (Quality and Rebate)
const getJwtCategories = companyId => get(`${url.GET_CATEGORIES}?company_id=${companyId}`);

// JWT Get Subcategories (Quality and Rebate)
const getJwtSubcategories = categoryId => {
  const endpoint = url.GET_SUBCATEGORIES.replace(':category_id', categoryId);
  return get(endpoint);
};

// JWT Get Varieties (Quality and Rebate)
const getJwtVarieties = subcategoryId => {
  const endpoint = url.GET_VARIETIES.replace(':subcategory_id', subcategoryId);
  return get(endpoint);
};

// JWT Upload Presign – Step 1: obtain a Cloudflare R2 presigned PUT URL
// Returns { upload_url, object_key, file_id, expires_in_seconds }
const postJwtUploadPresign = ({ file_name, file_size, mime_type, resource_type, contract_id }) =>
  post(url.POST_UPLOAD_PRESIGN, { file_name, file_size, mime_type, resource_type, contract_id });

// JWT Download URL – obtain a time-limited presigned GET URL for an uploaded file
// Pass sensitive: true for contracts/invoices (15-min expiry), default = 1-hour
const getJwtUploadDownloadUrl = ({ key, sensitive }) => {
  const params = new URLSearchParams({ key })
  if (sensitive) params.append("sensitive", "true")
  return get(`${url.GET_UPLOAD_DOWNLOAD_URL}?${params.toString()}`)
}

// JWT Delete Upload File – permanently remove a file from R2 storage
const deleteJwtUploadFile = ({ key }) =>
  del(url.DELETE_UPLOAD_FILE, { data: { key } })

// JWT Add Quality Rebate Schedule
const postJwtQualityRebateSchedule = schedule => {
  // Use postWithoutSpread to preserve nested array structure in details field
  return postWithoutSpread(url.POST_QUALITY_REBATE_SCHEDULE, schedule);
};

// JWT Get All Quality Rebate Schedules
const getJwtAllQualityRebateSchedules = () => get(url.GET_ALL_QUALITY_REBATE_SCHEDULES);

// JWT Delete Quality Rebate Schedule
const deleteJwtQualityRebateSchedule = scheduleId => del(`${url.DELETE_QUALITY_REBATE_SCHEDULE}/${scheduleId}`);

// JWT Get Bilty by Loading ID
const getJwtBiltyByLoading = loadingId => {
  const endpoint = url.GET_BILTY_BY_LOADING.replace(':loadingId', loadingId);
  console.log('🌐 API Call: GET', endpoint);
  return get(endpoint);
};

// JWT Get Bilties by Contract ID
const getJwtBiltyByContract = contractId => {
  const endpoint = url.GET_BILTY_BY_CONTRACT.replace(':contractId', contractId);
  return get(endpoint);
};

// JWT Download Bilty PDF
const downloadJwtBiltyPDF = loadingId => {
  const endpoint = url.DOWNLOAD_BILTY_PDF.replace(':loadingId', loadingId);
  console.log('🌐 API Call: GET', endpoint);
  return axiosApi.get(endpoint, {
    responseType: 'blob',
  })
  .then(response => {
    // Trigger browser download
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `bilty_${loadingId}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
    return response.data;
  })
  .catch(error => {
    console.error('❌ PDF Download Error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });
    throw error;
  });
};

// JWT Transporter Search (uses different base URL - port 5001)
const getTransporterSearchAPI = query => {
  console.log('🌐 API Call: GET', `${url.GET_TRANSPORTER_SEARCH}?searchTerm=${encodeURIComponent(query)}`);
  // Using full URL for external API on port 5001
  return axios.get(`${url.GET_TRANSPORTER_SEARCH}?searchTerm=${encodeURIComponent(query)}`, {
    withCredentials: true,
  })
  .then(response => {
    console.log('✅ API Response:', response.data);
    return response.data;
  })
  .catch(error => {
    console.error('❌ API Error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });
    throw error;
  });
};

// JWT Add Transporter
const addTransporterAPI = data => post(url.POST_ADD_TRANSPORTER, data);

// JWT Get All Transporters
const getAllTransportersAPI = () => get(url.GET_ALL_TRANSPORTERS);

// JWT Get Transporter By ID
const getTransporterByIdAPI = id => get(`${url.GET_TRANSPORTER_BY_ID}/${id}`);

// JWT Update Transporter Status
const updateTransporterStatusAPI = (id, status) => put(`${url.PUT_UPDATE_TRANSPORTER_STATUS}/${id}`, { status });

// ========================
// TRANSPORT REQUEST APIs
// ========================

// Create Transport Request
const createTransportRequestAPI = data => {
  console.log('🌐 API Call: POST', url.POST_CREATE_TRANSPORT_REQUEST, data);
  return post(url.POST_CREATE_TRANSPORT_REQUEST, data)
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// Get All Transport Requests
const getAllTransportRequestsAPI = (params = {}) => {
  console.log('🌐 API Call: GET', url.GET_ALL_TRANSPORT_REQUESTS, 'with params:', params);
  return get(url.GET_ALL_TRANSPORT_REQUESTS, { params })
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// Get Transport Request By ID
const getTransportRequestByIdAPI = id => {
  const endpoint = `${url.GET_TRANSPORT_REQUEST_BY_ID}/${id}`;
  console.log('🌐 API Call: GET', endpoint);
  return get(endpoint)
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// Get Transport Request By Contract ID (Check if transport request exists)
const getTransportRequestByContractIdAPI = contractId => {
  const endpoint = `${url.GET_TRANSPORT_REQUEST_BY_CONTRACT}/${contractId}`;
  console.log('🌐 API Call: GET', endpoint);
  return get(endpoint)
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// Update Transport Request
const updateTransportRequestAPI = (id, data) => {
  const endpoint = `${url.PUT_UPDATE_TRANSPORT_REQUEST}/${id}`;
  console.log('🌐 API Call: PUT', endpoint, data);
  return put(endpoint, data)
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// Send Request to Transporters
const sendRequestToTransportersAPI = (id, data) => {
  const endpoint = `${url.POST_SEND_REQUEST_TO_TRANSPORTERS}/${id}/send`;
  console.log('🌐 API Call: POST', endpoint, data);
  return post(endpoint, data)
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// Get Request Proposals
const getRequestProposalsAPI = id => {
  const endpoint = `${url.GET_REQUEST_PROPOSALS}/${id}/proposals`;
  console.log('🌐 API Call: GET', endpoint);
  return get(endpoint)
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// Accept Proposal
const acceptProposalAPI = (requestId, proposalId, data) => {
  const endpoint = `${url.POST_ACCEPT_PROPOSAL}/${proposalId}/accept`;
  const payload = {
    proposal_id: proposalId,
    ...data
  };
  console.log('🌐 API Call: POST', endpoint, payload);
  return post(endpoint, payload)
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// Reject Proposal
const rejectProposalAPI = (requestId, proposalId, data) => {
  const endpoint = `${url.POST_REJECT_PROPOSAL}/${requestId}/proposal/${proposalId}/reject`;
  console.log('🌐 API Call: POST', endpoint, data);
  return post(endpoint, data)
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// Counter Proposal
const counterProposalAPI = (requestId, proposalId, data) => {
  const endpoint = `${url.POST_COUNTER_PROPOSAL}/${proposalId}/counter`;
  const payload = {
    original_proposal_id: proposalId,
    ...data
  };
  console.log('🌐 API Call: POST', endpoint, payload);
  return post(endpoint, payload)
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// Get Truck Nominations
const getTruckNominationsAPI = id => {
  const endpoint = `${url.GET_TRUCK_NOMINATIONS}/${id}/nomination`;
  console.log('🌐 API Call: GET', endpoint);
  return get(endpoint)
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// Get Truck Nomination (single)
const getTruckNominationAPI = id => {
  const endpoint = `${url.GET_TRUCK_NOMINATION}/${id}/nomination`;
  console.log('🌐 API Call: GET', endpoint);
  return get(endpoint)
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// Cancel Transport Request
const cancelTransportRequestAPI = id => {
  const endpoint = `${url.DELETE_CANCEL_TRANSPORT_REQUEST}/${id}`;
  console.log('🌐 API Call: DELETE', endpoint);
  return del(endpoint)
    .then(response => {
      console.log('✅ API Response:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error('❌ API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
};

// CONTRACT SETTLEMENT API helpers
const postJwtCreateSettlement = data =>
  post(url.POST_CREATE_SETTLEMENT, data)

const getJwtAllSettlements = (status) => {
  const qs = status ? `?status=${status}` : ""
  return get(`${url.GET_ALL_SETTLEMENTS}${qs}`)
}

const getJwtSettlementsByContract = (contractId) =>
  get(url.GET_SETTLEMENTS_BY_CONTRACT.replace(":contract_id", contractId))

const getJwtSettlementById = (id) =>
  get(url.GET_SETTLEMENT_BY_ID.replace(":id", id))

const postJwtRespondToSettlement = (id, data) =>
  post(url.POST_RESPOND_SETTLEMENT.replace(":id", id), data)

const postJwtCancelSettlement = (id) =>
  post(url.POST_CANCEL_SETTLEMENT.replace(":id", id), {})

const postJwtUploadSettlementInvoice = (id, settlement_invoice) =>
  post(url.POST_UPLOAD_SETTLEMENT_INVOICE.replace(":id", id), { settlement_invoice })

// postForgetPwd
const postJwtForgetPwd = data => post(url.POST_FAKE_JWT_PASSWORD_FORGET, data);

// postSocialLogin
export const postSocialLogin = data => post(url.SOCIAL_LOGIN, data);

export {
  getLoggedInUser,
  isUserAuthenticated,
  postFakeRegister,
  postFakeLogin,
  postFakeProfile,
  postFakeForgetPwd,
  postJwtRegister,
  postJwtLogin,
  postJwtRefreshToken,
  postJwtLogout,
  getJwtActiveSessions,
  postJwtRevokeAllSessions,
  postJwtAddCompanyUser,
  getJwtCompanyUsers,
  putJwtUpdateCompanyUser,
  deleteJwtCompanyUser,
  getJwtUserProfile,
  putJwtUpdateUserProfile,
  putJwtChangePassword,
  postJwtAddEntity,
  getJwtAllEntities,
  putJwtUpdateEntity,
  deleteJwtEntity,
  getJwtGenericCommodityList,
  postJwtUserCommodity,
  getJwtAllUserCommodities,
  putJwtUpdateUserCommodity,
  putJwtUpdateCategory,
  putJwtUpdateSubcategory,
  putJwtUpdateVariety,
  deleteJwtUserCommodity,
  getJwtSearchParty,
  postJwtAddParty,
  getJwtAllParties,
  getJwtPendingParties,
  putJwtUpdateParty,
  deleteJwtParty,
  putJwtUpdatePartyStatus,
  putJwtApproveParty,
  putJwtDenyParty,
  putJwtInactiveParty,
  putJwtReactivateParty,
  postJwtCreateContract,
  postJwtContractAmendment,
  getJwtContractLoadingByContract,
  postJwtContractCancellationRequest,
  getJwtMyPendingCancelRequests,
  getJwtCancelRequestsByContract,
  putJwtAcknowledgeCancellation,
  getJwtMyPendingAmendRequests,
  putJwtRespondAmendmentRequest,
  getJwtCommodityDetail,
  getJwtAllContractAmendments,
  getJwtAllContracts,
  getJwtAllContractsWithInvoices,
  getJwtAllContractsWithInvoicesLoading,
  getJwtSearchContracts,
  postJwtAddInvoice,
  getJwtAllInvoices,
  putJwtUpdateInvoice,
  deleteJwtInvoice,
  postJwtAddContractLoading,
  putJwtUpdateContractLoadingDocuments,
  postJwtVehicleChange,
  getJwtSearchContractLoadingByTruck,
  getJwtAllContractUnloading,
  postJwtCreateContractUnloading,
  getJwtPreUnloadingDetail,
  postJwtSubmitPreUnloading,
  postJwtPreUnloadingSellerResponse,
  postJwtPreUnloadingSamplingVideo,
  postJwtSubmitInterimUnloading,
  getAllJwtInterimReports,
  postJwtInterimReportSellerResponse,
  postJwtInterimReportSamplingVideo,
  postJwtSubmitPostUnloading,
  getJwtPostUnloadingDetail,
  postJwtPostUnloadingSellerResponse,
  postJwtPostUnloadingLiabilityChoice,
  postJwtPostUnloadingFinalReport,
  postJwtPostUnloadingClaimHeadSellerResponse,
  postJwtSubmitRejectConsignment,
  getAllJwtRejectedConsignments,
  postJwtRejectConsignmentSellerResponse,
  postJwtRejectConsignmentBuyerRevision,
  getJwtUsersByEntityIds,
  getJwtCategories,
  getJwtSubcategories,
  getJwtVarieties,
  postJwtUploadPresign,
  getJwtUploadDownloadUrl,
  deleteJwtUploadFile,
  postJwtQualityRebateSchedule,
  getJwtAllQualityRebateSchedules,
  deleteJwtQualityRebateSchedule,
  getJwtBiltyByLoading,
  getJwtBiltyByContract,
  downloadJwtBiltyPDF,
  getJwtDashboardStats,
  getJwtContractStats,
  getJwtPartyStats,
  postJwtForgetPwd,
  postJwtProfile,
  getTransporterSearchAPI,
  addTransporterAPI,
  getAllTransportersAPI,
  getTransporterByIdAPI,
  updateTransporterStatusAPI,
  createTransportRequestAPI,
  getAllTransportRequestsAPI,
  getTransportRequestByIdAPI,
  getTransportRequestByContractIdAPI,
  updateTransportRequestAPI,
  sendRequestToTransportersAPI,
  getRequestProposalsAPI,
  acceptProposalAPI,
  rejectProposalAPI,
  counterProposalAPI,
  getTruckNominationsAPI,
  getTruckNominationAPI,
  cancelTransportRequestAPI,
  getAllLoadingsAPI,
  getJwtContractLoadingBalance,
  postJwtCreateSettlement,
  getJwtAllSettlements,
  getJwtSettlementsByContract,
  getJwtSettlementById,
  postJwtRespondToSettlement,
  postJwtCancelSettlement,
  postJwtUploadSettlementInvoice,
};
