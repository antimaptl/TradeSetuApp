//REGISTER
export const POST_FAKE_REGISTER = "/post-fake-register";

//LOGIN
export const POST_FAKE_LOGIN = "/post-fake-login";

// JWT AUTHENTICATION
export const POST_JWT_LOGIN = "/auth/login";
export const POST_JWT_REFRESH_TOKEN = "/auth/refresh-token";
export const POST_JWT_LOGOUT = "/auth/logout";
export const GET_JWT_SESSIONS = "/auth/sessions";
export const POST_JWT_REVOKE_ALL_SESSIONS = "/auth/revoke-all-sessions";
// JWT REGISTER
export const POST_JWT_REGISTER = "/auth/company/register";

// JWT COMPANY USER
export const POST_JWT_ADD_COMPANY_USER = "/auth/company/user/register";
export const GET_JWT_COMPANY_USERS = "/auth/company/users";
export const PUT_JWT_UPDATE_COMPANY_USER = "/auth/company/user";
export const DELETE_JWT_COMPANY_USER = "/auth/company/user";
export const GET_JWT_USER_PROFILE = "/auth/company/userprofile";
export const PUT_JWT_UPDATE_USER_PROFILE = "/auth/company/userprofile";
export const PUT_JWT_CHANGE_PASSWORD = "/auth/company/userprofile/change-password";

// JWT ENTITY
export const POST_ADD_ENTITY = "/entity/addentity";
export const GET_ALL_ENTITIES = "/entity/allentity";
export const PUT_UPDATE_ENTITY = "/entity/updateentity";
export const DELETE_ENTITY = "/entity/deleteentity";

// JWT USER COMMODITY
export const GET_GENERIC_COMMODITY_LIST = "/genriccomoditylist";
export const POST_USER_COMMODITY = "/usercommodity/add";
export const GET_ALL_USER_COMMODITIES = "/usercommodity/view";
export const PUT_UPDATE_USER_COMMODITY = "/usercommodity";
export const DELETE_USER_COMMODITY = "/usercommodity";
export const PUT_UPDATE_CATEGORY = "/usercommodity/categories";
export const PUT_UPDATE_SUBCATEGORY = "/usercommodity/subcategories";
export const PUT_UPDATE_VARIETY = "/usercommodity/varieties";

// JWT PARTY endpoints (party search reuses entity search endpoint)
export const GET_PARTY_SEARCH = "/entity/search";
export const POST_ADD_PARTY = "/party/create";
export const GET_ALL_PARTIES = "/party";
export const UPDATE_PARTY = "/party";
export const DELETE_PARTY = "/party";
export const UPDATE_PARTY_STATUS = "/party";
export const APPROVE_PARTY = "/party/:id/approve";
export const DENY_PARTY = "/party/:id/reject";
export const INACTIVE_PARTY = "/party/:id/inactive";
export const REACTIVATE_PARTY = "/party/:id/reactivate";
export const GET_PENDING_PARTIES = "/party/pending";

// CONTRACT endpoints
export const POST_CREATE_CONTRACT = "/contract/createcontract";
export const GET_CONTRACT_MY_ROLE = "/contract/:id/my-role";
export const POST_CONTRACT_CANCELLATION_REQUEST = "/contract-cancellation/request";

export const POST_CONTRACT_AMENDMENT = "/contract-amendment/submit";
export const GET_ALL_CONTRACTS = "/contract/details/all";
//export const GET_ALL_CONTRACTS = "/contract/details/all/optimized";
export const GET_ALL_CONTRACTS_WITH_INVOICES = "/contract/details-with-invoices/all";
export const GET_ALL_CONTRACTS_WITH_INVOICES_LOADING = "/contract/details-with-invoices-loading/all";
export const GET_USERS_BY_ENTITY_IDS = "/auth/company/users/search";
export const GET_CONTRACT_SEARCH = "/contract/search";

//CONTRACT REQUEST endpoints
export const GET_MY_PENDING_CANCEL_REQUESTS = "/contract-cancellation/my-pending";
export const GET_CANCEL_REQUESTS_BY_CONTRACT = "/contract-cancellation/contract/:id";
export const PUT_ACKNOWLEDGE_CANCELLATION = "/contract-cancellation/acknowledge";
export const GET_MY_PENDING_AMEND_REQUESTS = "/contract-amendment/my-pending";
export const PUT_RESPOND_AMENDMENT_REQUEST = "/contract-amendment/:id/respond";
export const GET_ALL_CONTRACT_AMENDMENTS   = "/contract-amendment/contract/all";
export const GET_COMMODITY_DETAIL = "/usercommodity/commodity-detail";


// INVOICE endpoints
export const POST_ADD_INVOICE = "/invoice/add";
export const GET_ALL_INVOICES = "/invoice/all";
export const PUT_UPDATE_INVOICE = "/invoice";
export const DELETE_INVOICE = "/invoice";

// CONTRACT LOADING endpoints
export const GET_CONTRACT_LOADING_BY_CONTRACT = "/contract-loading/by-contract/:contract_id";
export const POST_ADD_CONTRACT_LOADING = "/contract-loading/add";
export const PUT_UPDATE_CONTRACT_LOADING_DOCUMENTS = "/contract-loading/:id";
export const POST_VEHICLE_CHANGE = "/contract-loading/:id/vehicle-change";
export const GET_SEARCH_CONTRACT_LOADING = "/contract-loading/search";
export const GET_ALL_LOADINGS = "/contract-loading/";
export const GET_CONTRACT_LOADING_BALANCE = "/contract-loading/balance-report/:id";

// DASHBOARD endpoints
export const GET_DASHBOARD_STATS = "/dashboard/stats";
export const GET_CONTRACT_STATS = "/dashboard/contracts";
export const GET_PARTY_STATS = "/dashboard/parties";

// CONTRACT UNLOADING endpoints
export const GET_ALL_CONTRACT_UNLOADING = "/contract-unloading/";
export const POST_CREATE_CONTRACT_UNLOADING = "/contract-unloading/add";
export const GET_PRE_UNLOADING_DETAIL = "/contract-unloading/:id/pre-unloading";
export const POST_SUBMIT_PRE_UNLOADING = "/contract-unloading/:id/pre-unloading";
export const POST_PRE_UNLOADING_SELLER_RESPONSE = "/contract-unloading/:id/pre-unloading/seller-response";
export const POST_PRE_UNLOADING_SAMPLING_VIDEO = "/contract-unloading/:id/pre-unloading/sampling-video";
export const POST_SUBMIT_INTERIM_UNLOADING = "/contract-unloading/:id/interim-report";
export const GET_ALL_INTERIM_REPORTS = "/contract-unloading/:id/interim-reports";
export const POST_INTERIM_REPORT_SELLER_RESPONSE = "/contract-unloading/:id/interim-report/:reportId/seller-response";
export const POST_INTERIM_REPORT_SAMPLING_VIDEO = "/contract-unloading/:id/interim-report/:reportId/sampling-video";
export const PUT_UPDATE_INTERIM_REPORT = "/contract-unloading/:id/interim-report/:reportId";
export const DELETE_INTERIM_REPORT = "/contract-unloading/:id/interim-report/:reportId";
export const POST_SUBMIT_POST_UNLOADING = "/contract-unloading/:id/post-unloading";
export const GET_POST_UNLOADING_DETAIL = "/contract-unloading/:id/post-unloading";
export const POST_POST_UNLOADING_SELLER_RESPONSE = "/contract-unloading/:id/post-unloading/seller-response";
export const POST_POST_UNLOADING_SELLER_LIABILITY_CHOICE = "/contract-unloading/:id/post-unloading/seller-liability-choice";
export const POST_POST_UNLOADING_FINAL_REPORT = "/contract-unloading/:id/post-unloading/final-report";
export const POST_POST_UNLOADING_CLAIM_HEAD_SELLER_RESPONSE = "/contract-unloading/:id/post-unloading/claim-head/:headId/seller-response";
export const POST_SUBMIT_REJECT_CONSIGNMENT = "/contract-unloading/:id/rejected-consignment";
export const GET_ALL_REJECTED_CONSIGNMENTS = "/contract-unloading/:id/rejected-consignments";
export const POST_REJECT_CONSIGNMENT_SELLER_RESPONSE = "/contract-unloading/:id/rejected-consignment/:rejectionId/seller-response";
export const POST_REJECT_CONSIGNMENT_BUYER_REVISION = "/contract-unloading/:id/rejected-consignment/:rejectionId/buyer-revision";
export const PUT_UPDATE_REJECTED_CONSIGNMENT = "/contract-unloading/:id/rejected-consignment/:rejectionId";
export const DELETE_REJECTED_CONSIGNMENT = "/contract-unloading/:id/rejected-consignment/:rejectionId";

// TRANSPORTER endpoints
export const TRANSPORT_BASE_URL = process.env.REACT_APP_TRANSPORT_BASE_URL || "http://localhost:5001/api";
export const GET_TRANSPORTER_SEARCH = `${TRANSPORT_BASE_URL}/company/search-advanced`;
export const POST_ADD_TRANSPORTER = "/transporter/create";
export const GET_ALL_TRANSPORTERS = "/transporter";
export const GET_TRANSPORTER_BY_ID = "/transporter";
export const PUT_UPDATE_TRANSPORTER_STATUS = "/transporter";

// TRANSPORT REQUEST endpoints
export const POST_CREATE_TRANSPORT_REQUEST = "/transport/request/create";
export const GET_ALL_TRANSPORT_REQUESTS = "/transport/requests";
export const GET_TRANSPORT_REQUEST_BY_ID = "/transport/request";
export const GET_TRANSPORT_REQUEST_BY_CONTRACT = "/transport/check-by-contract";
export const PUT_UPDATE_TRANSPORT_REQUEST = "/transport-request";
export const POST_SEND_REQUEST_TO_TRANSPORTERS = "/transport-request";
export const GET_REQUEST_PROPOSALS = "/transport/request";
export const POST_ACCEPT_PROPOSAL = "/transport/proposal";
export const POST_REJECT_PROPOSAL = "/transport-request";
export const POST_COUNTER_PROPOSAL = "/transport/proposal";
export const GET_TRUCK_NOMINATIONS = "/transport/request";
export const GET_TRUCK_NOMINATION = "/transport/request";
export const DELETE_CANCEL_TRANSPORT_REQUEST = "/transport-request";

// UPLOAD endpoints
export const POST_UPLOAD_PRESIGN = "/upload/presign";
export const GET_UPLOAD_DOWNLOAD_URL = "/upload/download-url";
export const DELETE_UPLOAD_FILE = "/upload";

// QUALITY AND REBATE endpoints
export const GET_CATEGORIES = "/usercommodity/categories";
export const GET_SUBCATEGORIES = "/usercommodity/categories/:category_id/subcategories";
export const GET_VARIETIES = "/usercommodity/subcategories/:subcategory_id/varieties";
export const POST_QUALITY_REBATE_SCHEDULE = "/quality-rebate-schedule";
export const GET_ALL_QUALITY_REBATE_SCHEDULES = "/quality-rebate-schedule";
export const DELETE_QUALITY_REBATE_SCHEDULE = "/quality-rebate-schedule";

// BILTY endpoints
export const GET_BILTY_BY_LOADING = "/bilty-proxy/view/:loadingId";
export const GET_BILTY_BY_CONTRACT = "/bilty-proxy/view-by-contract/:contractId";
export const DOWNLOAD_BILTY_PDF = "/bilty-proxy/download-pdf/:loadingId";

// CONTRACT SETTLEMENT endpoints
export const POST_CREATE_SETTLEMENT          = "/contract-settlement/propose";
export const GET_ALL_SETTLEMENTS             = "/contract-settlement";
export const GET_SETTLEMENTS_BY_CONTRACT     = "/contract-settlement/contract/:contract_id";
export const GET_SETTLEMENT_BY_ID            = "/contract-settlement/:id";
export const POST_RESPOND_SETTLEMENT         = "/contract-settlement/:id/respond";
export const POST_CANCEL_SETTLEMENT          = "/contract-settlement/:id/cancel";
export const POST_UPLOAD_SETTLEMENT_INVOICE  = "/contract-settlement/:id/upload-invoice";

export const POST_FAKE_PASSWORD_FORGET = "/fake-forget-pwd";
export const POST_FAKE_JWT_PASSWORD_FORGET = "/jwt-forget-pwd";
export const SOCIAL_LOGIN = "/social-login";

//PROFILE
export const POST_EDIT_JWT_PROFILE = "/post-jwt-profile";
export const POST_EDIT_PROFILE = "/post-fake-profile";