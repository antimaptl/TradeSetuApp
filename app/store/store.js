import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers } from 'redux';

import authReducer from './slices/auth/authSlice';
import loginReducer from './slices/auth/login/loginSlice';
import logoutReducer from './slices/auth/logout/logoutSlice';
import registerReducer from './slices/auth/register/registerSlice';
import userReducer from './slices/account/userSlice';
import appReducer from './slices/app/appSlice';
import addEntityReducer from './slices/entity/addEntity/addEntitySlice';
import allEntityReducer from './slices/entity/allEntity/allEntitySlice';
import addUserReducer from './slices/user/addUser/addUserSlice';
import allUserReducer from './slices/user/allUser/allUserSlice';
import addCommodityReducer from './slices/commodity/addCommodity/addCommoditySlice';
import genericCommodityReducer from './slices/commodity/genericCommodity/genericCommoditySlice';
import allCommodityReducer from './slices/commodity/allCommodity/allCommoditySlice';
import alertReducer from './slices/alert/alertSlice';
import addPartyReducer from './slices/party/addParty/addPartySlice';
import allPartyReducer from './slices/party/allParty/allPartySlice';
import addQualityandRebateReducer from './slices/QualityandRebate/addQualityandRebate/addQualityandRebateSlice';
import allQualityandRebateReducer from './slices/QualityandRebate/allQualityandRebate/allQualityandRebateSlice';
import createNewContractReducer from './slices/contract/createNewContract/createNewContractSlice';
import allContractReducer from './slices/contract/allContract/allContractSlice';
import contractDetailsReducer from './slices/contract/contractDetails/contractDetailsSlice';
import amendContractReducer from './slices/contract/amendContract/amendContractSlice';
import cancelContractReducer from './slices/contract/cancelContract/cancelContractSlice';
import cancelRequestsReducer from './slices/contract/cancelRequests/cancelRequestsSlice';
import amendRequestsReducer from './slices/contract/amendRequests/amendRequestsSlice';
import sendNewInvoiceReducer from './slices/invoice/sendNewInvoice/sendNewInvoiceSlice';
import sendNewInvoiceDetailsReducer from './slices/invoice/sendNewInvoiceDetails/sendNewInvoiceDetailsSlice';
import sendInvoiceReducer from './slices/invoice/addInvoice/sendInvoiceSlice';
import cancelInvoiceReducer from './slices/invoice/cancelInvoice/cancelInvoiceSlice';
import amendInvoiceReducer from './slices/invoice/amendInvoice/amendInvoiceSlice';
import loadingAndUnloadingReducer from './slices/LoadingAndUnloading/loadingSlice';
import unloadingReducer from './slices/LoadingAndUnloading/Unloading/unloadingSlice';
import transporterReducer from './slices/transporter/transporterSlice';
import contractSettlementReducer from './slices/contract/contractSettlement/contractSettlementSlice';
import invoiceReducer from './slices/invoice/invoiceSlice';
import rootSaga from './sagas/rootSaga';

// Create saga middleware
const sagaMiddleware = createSagaMiddleware();

// Persist configuration
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['auth', 'register', 'app'], // Only persist auth, register and app state
  blacklist: ['user'], // Don't persist user slice (will be fetched from API)
};

// Combine reducers
const rootReducer = combineReducers({
  auth: authReducer,
  login: loginReducer,
  logout: logoutReducer,
  register: registerReducer,
  user: userReducer,
  app: appReducer,
  addEntity: addEntityReducer,
  allEntity: allEntityReducer,
  addUser: addUserReducer,
  allUser: allUserReducer,
  addCommodity: addCommodityReducer,
  genericCommodity: genericCommodityReducer,
  allCommodity: allCommodityReducer,
  alert: alertReducer,
  addParty: addPartyReducer,
  allParty: allPartyReducer,
  addQualityandRebate: addQualityandRebateReducer,
  allQualityandRebate: allQualityandRebateReducer,
  createNewContract: createNewContractReducer,
  allContract: allContractReducer,
  contractDetails: contractDetailsReducer,
  amendContract: amendContractReducer,
  cancelContract: cancelContractReducer,
  cancelRequests: cancelRequestsReducer,
  amendRequests: amendRequestsReducer,
  sendNewInvoice: sendNewInvoiceReducer,
  sendNewInvoiceDetails: sendNewInvoiceDetailsReducer,
  sendInvoice: sendInvoiceReducer,
  cancelInvoice: cancelInvoiceReducer,
  amendInvoice: amendInvoiceReducer,
  loadingAndUnloading: loadingAndUnloadingReducer,
  unloading: unloadingReducer,
  transporter: transporterReducer,
  contractSettlement: contractSettlementReducer,
  invoice: invoiceReducer,
});

// Create persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store
const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'persist/PERSIST',
          'persist/REHYDRATE',
          'loadingAndUnloading/amendContractLoadingRequest',
          'loadingAndUnloading/addContractLoadingRequest',
          'loadingAndUnloading/addVehicleChangeRequest',
          'loadingAndUnloading/deleteVehicleChangeRequest',
          'loadingAndUnloading/submitLoadingData/pending',
          'loadingAndUnloading/submitLoadingData/fulfilled',
          'loadingAndUnloading/submitLoadingData/rejected',
          'unloading/searchLoadingRecordsRequest',
          'unloading/createContractUnloadingRequest',
          'unloading/addPreUnloadingDetailRequest',
          'unloading/addInterimReportRequest',
          'unloading/addPostUnloadingDetailRequest',
          'unloading/addRejectedConsignmentRequest',
          'unloading/submitPreUnloadingDataRequest',
          // Success/Failure actions might also carry non-serializable errors or objects
          'unloading/searchLoadingRecordsSuccess',
          'unloading/searchLoadingRecordsFailure',
          'unloading/createContractUnloadingSuccess',
          'unloading/createContractUnloadingFailure',
          'unloading/submitPreUnloadingDataSuccess',
          'unloading/submitPreUnloadingDataFailure',
          'unloading/addPreUnloadingDetailSuccess',
          'unloading/addPreUnloadingDetailFailure',
          'unloading/addInterimReportSuccess',
          'unloading/addInterimReportFailure',
          'unloading/addPostUnloadingDetailSuccess',
          'unloading/addPostUnloadingDetailFailure',
          'unloading/addRejectedConsignmentSuccess',
          'unloading/addRejectedConsignmentFailure',
        ],
        ignoredActionPaths: ['meta.arg', 'payload'],
        ignoredPaths: ['alert.onConfirm', 'alert.onCancel'],
      },
    }).concat(sagaMiddleware),
  devTools: __DEV__, // Enable Redux DevTools in development
});

// Run saga middleware
sagaMiddleware.run(rootSaga);

// Create persistor
export const persistor = persistStore(store);

export default store;
