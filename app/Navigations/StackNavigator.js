import React from "react";
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Splash from "../Screens/Onboarding/Splash";
import Onboarding from "../Screens/Onboarding/Onboarding";
import Welcome from "../Screens/Onboarding/Welcome";
import SignUp from "../Screens/Auth/SignUp";
import SignIn from "../Screens/Auth/SignIn";
import ResetPassword from "../Screens/Auth/ResetPassword";
import DrawerNavigation from "./DrawerNavigation";
import Products from "../Screens/Products/Products";
import ProductDetail from "../Screens/Products/ProductDetail";
import Featured from "../Screens/Featured/Featured";
import Orders from "../Screens/Orders/Orders";
import DeliveryTracking from "../Screens/Delivery/DeliveryTracking";
import Wishlist from "../Screens/Wishlist/Wishlist";
import Profile from "../Screens/Account/Profile";
import EditProfile from "../Screens/Account/EditProfile";
import Coupons from "../Screens/Account/Coupons";
import Address from "../Screens/Account/Address";
import AddDeliveryAddress from "../Screens/Account/AddDeliveryAddress";
import Filter from "../Screens/Filter/Filter";
import Items from "../Screens/Items/Items";
import CategoryHome from "../Screens/Categories/CategoryHome";
import Search from "../Screens/Search/Search";
import Payment from "../Screens/Delivery/Payment";
import Components from "../Screens/Components/Components";
import AccordionScreen from "../Screens/Components/Accordion";
import ActionSheet from "../Screens/Components/ActionSheet";
import Buttons from "../Screens/Components/Buttons";
import Inputs from "../Screens/Components/Inputs";
import ActionModals from "../Screens/Components/ActionModals";
import Charts from "../Screens/Components/Charts";
import Chips from "../Screens/Components/Chips";
import CollapseElements from "../Screens/Components/CollapseElements";
import DividerElements from "../Screens/Components/DividerElements";
import FileUploads from "../Screens/Components/FileUploads";
import Headers from "../Screens/Components/Headers";
import Footers from "../Screens/Components/Footers";
import TabStyle1 from "../components/Footers/FooterStyle1";
import TabStyle2 from "../components/Footers/FooterStyle2";
import TabStyle3 from "../components/Footers/FooterStyle3";
import TabStyle4 from "../components/Footers/FooterStyle4";
import ListScreen from "../Screens/Components/Lists";
import Paginations from "../Screens/Components/Paginations";
import Pricings from "../Screens/Components/Pricings";
import Snackbars from "../Screens/Components/Snakbars";
import Socials from "../Screens/Components/Socials";
import SwipeableScreen from "../Screens/Components/Swipeable";
import Tabs from "../Screens/Components/Tabs";
import Tables from "../Screens/Components/Tables";
import Toggles from "../Screens/Components/Toggles";
import Cart from "../Screens/Cart/Cart";
import AddEntity from "../Screens/Entity/AddEntity";
import AllEntity from "../Screens/Entity/AllEntity";
import AddCommodity from "../Screens/Commodity/AddCommodity";
import AllCommodity from "../Screens/Commodity/AllCommodity";
import SendNewInvoice from "../Screens/Invoice/SendNewInvoice";
import SendNewInvoiceDetails from "../Screens/Invoice/SendNewInvoiceDetails";
import CancelAnInvoice from "../Screens/Invoice/CancelAnInvoice";
import AmendAnInvoice from "../Screens/Invoice/AmendAnInvoice";
import AllInvoice from "../Screens/Invoice/AllInvoice";
import AllParty from "../Screens/Party/AllParty";
import AddParty from "../Screens/Party/AddParty";
import CreateNewContract from "../Screens/Contract/CreateNewContract";
import AllContract from "../Screens/Contract/AllContract";
import ContractDetails from "../Screens/Contract/ContractDetails";
import AmendContract from "../Screens/Contract/AmendContract";
import CancelContract from "../Screens/Contract/CancelContract";
import AddQualityandRebate from "../Screens/QualityandRebate/AddQualityandRebate";
import AllQualityandRebate from "../Screens/QualityandRebate/AllQualityandRebate";
import AddUser from "../Screens/User/AddUser";
import AllUser from "../Screens/User/AllUser";
import AddTransporter from "../Screens/Transporter/AddTransporter";
import AllTransporter from "../Screens/Transporter/AllTransporter";
import AddTransportRequest from "../Screens/TransportRequest/AddTransportRequest";
import AllTransportRequest from "../Screens/TransportRequest/AllTransportRequest";
import CreateTransportRequest from "../Screens/TransportRequest/CreateTransportRequest";
import TransportRequestDetails from "../Screens/TransportRequest/TransportRequestDetails";
import AddBilty from "../Screens/Bilty/AddBilty";
import AllBilty from "../Screens/Bilty/AllBilty";
import CancelRequest from "../Screens/CancelRequests/CancelRequest";
import AmendRequest from "../Screens/CancelRequests/AmendRequest";
import AmendRequestDetails from "../Screens/CancelRequests/AmendRequestDetails";
import SettleRequest from "../Screens/CancelRequests/SettleRequest";
import RaiseSettlement from "../Screens/ContractSettlement/RaiseSettlement";
import SettlementRequests from "../Screens/ContractSettlement/SettlementRequests";

import UpdateLoading from "../Screens/UpdateLoadingPage/UpdateLoading";
import AddLoading from "../Screens/UpdateLoadingPage/AddLoading";
import AllLoading from "../Screens/UpdateLoadingPage/AllLoading";
import LoadingDetails from "../Screens/UpdateLoadingPage/LoadingDetails";
import UpdateNewLoading from "../Screens/UpdateLoadingPage/UpdateNewLoading";
import AddDocumentsLoading from "../Screens/UpdateLoadingPage/AddDocumentsLoading";
import UpdateChangeInTruck from "../Screens/UpdateLoadingPage/UpdateChangeInTruck";
import InterimUnloadingQualityReport from "../Screens/UpdateUnloading/InterimUnloadingQualityReport";
import PostUnloadingDetails from "../Screens/UpdateUnloading/PostUnloadingDetails";
import PreUnloadingDetails from "../Screens/UpdateUnloading/PreUnloadingDetails";
import RejectConsignments from "../Screens/UpdateUnloading/RejectConsignments";
import AllUnloading from "../Screens/UpdateUnloading/AllUnloading";
import UnloadingDetails from "../Screens/UpdateUnloading/UnloadingDetails";
import AboutUs from "../Screens/About/AboutUs";
import Services from "../Screens/About/Services";
import TermsAndConditions from "../Screens/About/TermsAndConditions";
import FAQ from "../Screens/Account/FAQ";


const StackComponent = createNativeStackNavigator();

const StackNavigator = () => {

  return (
    <>

      <StackComponent.Navigator
        initialRouteName={"Splash"}
        detachInactiveScreens={true}
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: "transparent" },
        }}
      >
        <StackComponent.Screen name={"Splash"} component={Splash} />
        <StackComponent.Screen name={"Onboarding"} component={Onboarding} />
        <StackComponent.Screen name={"Welcome"} component={Welcome} />
        <StackComponent.Screen name={"SignUp"} component={SignUp} />
        <StackComponent.Screen name={"SignIn"} component={SignIn} />
        <StackComponent.Screen name={"ResetPassword"} component={ResetPassword} />
        <StackComponent.Screen name={"DrawerNavigation"} component={DrawerNavigation} />
        <StackComponent.Screen name={"Cart"} component={Cart} />
        <StackComponent.Screen name={"CategoryHome"} component={CategoryHome} />
        <StackComponent.Screen name={"Products"} component={Products} />
        <StackComponent.Screen name={"ProductDetail"} component={ProductDetail} />
        <StackComponent.Screen name={"Featured"} component={Featured} />
        <StackComponent.Screen name={"Orders"} component={Orders} />
        <StackComponent.Screen name={"DeliveryTracking"} component={DeliveryTracking} />
        <StackComponent.Screen name={"Wishlist"} component={Wishlist} />
        <StackComponent.Screen name={"Profile"} component={Profile} />
        <StackComponent.Screen name={"EditProfile"} component={EditProfile} />
        <StackComponent.Screen name={"Coupons"} component={Coupons} />
        <StackComponent.Screen name={"Address"} component={Address} />
        <StackComponent.Screen name={"Payment"} component={Payment} />
        <StackComponent.Screen name={"AddDeliveryAddress"} component={AddDeliveryAddress} />
        <StackComponent.Screen name={"Filter"} component={Filter} />
        <StackComponent.Screen name={"Items"} component={Items} />
        <StackComponent.Screen name={"Search"} component={Search} />
        <StackComponent.Screen name={"Components"} component={Components} />
        <StackComponent.Screen name={"Accordion"} component={AccordionScreen} />
        <StackComponent.Screen name={"ActionSheet"} component={ActionSheet} />
        <StackComponent.Screen name={"ActionModals"} component={ActionModals} />
        <StackComponent.Screen name={"Buttons"} component={Buttons} />
        <StackComponent.Screen name={"Charts"} component={Charts} />
        <StackComponent.Screen name={"Chips"} component={Chips} />
        <StackComponent.Screen name={"CollapseElements"} component={CollapseElements} />
        <StackComponent.Screen name={"DividerElements"} component={DividerElements} />
        <StackComponent.Screen name={"FileUploads"} component={FileUploads} />
        <StackComponent.Screen name={"Inputs"} component={Inputs} />
        <StackComponent.Screen name={"Headers"} component={Headers} />
        <StackComponent.Screen name={"Footers"} component={Footers} />
        <StackComponent.Screen name={"TabStyle1"} component={TabStyle1} />
        <StackComponent.Screen name={"TabStyle2"} component={TabStyle2} />
        <StackComponent.Screen name={"TabStyle3"} component={TabStyle3} />
        <StackComponent.Screen name={"TabStyle4"} component={TabStyle4} />
        <StackComponent.Screen name={"lists"} component={ListScreen} />
        <StackComponent.Screen name={"Paginations"} component={Paginations} />
        <StackComponent.Screen name={"Pricings"} component={Pricings} />
        <StackComponent.Screen name={"Snackbars"} component={Snackbars} />
        <StackComponent.Screen name={"Socials"} component={Socials} />
        <StackComponent.Screen name={"Swipeable"} component={SwipeableScreen} />
        <StackComponent.Screen name={"Tabs"} component={Tabs} />
        <StackComponent.Screen name={"Tables"} component={Tables} />
        <StackComponent.Screen name={"Toggles"} component={Toggles} />
        <StackComponent.Screen name={"AddEntity"} component={AddEntity} />
        <StackComponent.Screen name={"AllEntity"} component={AllEntity} />
        <StackComponent.Screen name={"AddCommodity"} component={AddCommodity} />
        <StackComponent.Screen name={"AllCommodity"} component={AllCommodity} />
        <StackComponent.Screen name={"SendNewInvoice"} component={SendNewInvoice} />
        <StackComponent.Screen name={"SendNewInvoiceDetails"} component={SendNewInvoiceDetails} />
        <StackComponent.Screen name={"CancelAnInvoice"} component={CancelAnInvoice} />
        <StackComponent.Screen name={"AmendAnInvoice"} component={AmendAnInvoice} />
        <StackComponent.Screen name={"AllInvoice"} component={AllInvoice} />
        <StackComponent.Screen name={"AllParty"} component={AllParty} />
        <StackComponent.Screen name={"AddParty"} component={AddParty} />
        <StackComponent.Screen name={"AddQualityandRebate"} component={AddQualityandRebate} />
        <StackComponent.Screen name={"AllQualityandRebate"} component={AllQualityandRebate} />
        <StackComponent.Screen name={"AddUser"} component={AddUser} />
        <StackComponent.Screen name={"AllUser"} component={AllUser} />
        <StackComponent.Screen name={"AddTransporter"} component={AddTransporter} />
        <StackComponent.Screen name={"AllTransporter"} component={AllTransporter} />
        <StackComponent.Screen name={"AddTransportRequest"} component={AddTransportRequest} />
        <StackComponent.Screen name={"AllTransportRequest"} component={AllTransportRequest} />
        <StackComponent.Screen name={"CreateTransportRequest"} component={CreateTransportRequest} />
        <StackComponent.Screen name={"TransportRequestDetails"} component={TransportRequestDetails} />
        <StackComponent.Screen name={"AddBilty"} component={AddBilty} />
        <StackComponent.Screen name={"AllBilty"} component={AllBilty} />
        <StackComponent.Screen name={"CancelRequest"} component={CancelRequest} />
        <StackComponent.Screen name={"AmendRequest"} component={AmendRequest} />
        <StackComponent.Screen name={"AmendRequestDetails"} component={AmendRequestDetails} />
        <StackComponent.Screen name={"SettleRequest"} component={SettleRequest} />
        <StackComponent.Screen name={"RaiseSettlement"} component={RaiseSettlement} />
        <StackComponent.Screen name={"SettlementRequests"} component={SettlementRequests} />
        <StackComponent.Screen name={"CreateNewContract"} component={CreateNewContract} />
        <StackComponent.Screen name={"AllContract"} component={AllContract} />
        <StackComponent.Screen name={"ContractDetails"} component={ContractDetails} />
        <StackComponent.Screen name={"AmendContract"} component={AmendContract} />
        <StackComponent.Screen name={"CancelContract"} component={CancelContract} />
        <StackComponent.Screen name={"UpdateLoading"} component={UpdateLoading} />
        <StackComponent.Screen name={"AddLoading"} component={AddLoading} />
        <StackComponent.Screen name={"AllLoading"} component={AllLoading} />
        <StackComponent.Screen name={"LoadingDetails"} component={LoadingDetails} />
        <StackComponent.Screen name={"UpdateNewLoading"} component={UpdateNewLoading} />
        <StackComponent.Screen name={"AddDocumentsLoading"} component={AddDocumentsLoading} />
        <StackComponent.Screen name={"UpdateChangeInTruck"} component={UpdateChangeInTruck} />
        <StackComponent.Screen name={"InterimUnloadingQualityReport"} component={InterimUnloadingQualityReport} />
        <StackComponent.Screen name={"PostUnloadingDetails"} component={PostUnloadingDetails} />
        <StackComponent.Screen name={"PreUnloadingDetails"} component={PreUnloadingDetails} />
        <StackComponent.Screen name={"RejectConsignments"} component={RejectConsignments} />
        <StackComponent.Screen name={"AllUnloading"} component={AllUnloading} />
        <StackComponent.Screen name={"UnloadingDetails"} component={UnloadingDetails} />
        <StackComponent.Screen name={"AboutUs"} component={AboutUs} />
        <StackComponent.Screen name={"Services"} component={Services} />
        <StackComponent.Screen name={"TermsAndConditions"} component={TermsAndConditions} />
        <StackComponent.Screen name={"FAQ"} component={FAQ} />
      </StackComponent.Navigator>
    </>
  );
};
export default StackNavigator;
