/**
 * Route Configuration Registry
 * Centralized list of all screen routes grouped logically for better readability and maintenance.
 */

// Onboarding & Auth
import Splash from "../Screens/Onboarding/Splash";
import Onboarding from "../Screens/Onboarding/Onboarding";
import Welcome from "../Screens/Onboarding/Welcome";
import SignUp from "../Screens/Auth/SignUp";
import SignIn from "../Screens/Auth/SignIn";
import ResetPassword from "../Screens/Auth/ResetPassword";
import DrawerNavigation from "./DrawerNavigation";

// E-Commerce & Products
import Orders from "../Screens/Orders/Orders";
import Items from "../Screens/Items/Items";
import Search from "../Screens/Search/Search";

// Account & Profile
import Profile from "../Screens/Account/Profile";
import EditProfile from "../Screens/Account/EditProfile";
import Coupons from "../Screens/Account/Coupons";
import Address from "../Screens/Account/Address";
import AddDeliveryAddress from "../Screens/Account/AddDeliveryAddress";
import FAQ from "../Screens/Account/FAQ";

// UI Components Library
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

// Entities, Commodities & Masters
import AddEntity from "../Screens/Entity/AddEntity";
import AllEntity from "../Screens/Entity/AllEntity";
import AddCommodity from "../Screens/Commodity/AddCommodity";
import AllCommodity from "../Screens/Commodity/AllCommodity";
import AllParty from "../Screens/Party/AllParty";
import AddParty from "../Screens/Party/AddParty";
import AddUser from "../Screens/User/AddUser";
import AllUser from "../Screens/User/AllUser";
import AddTransporter from "../Screens/Transporter/AddTransporter";
import AllTransporter from "../Screens/Transporter/AllTransporter";

// Invoices & Contracts
import SendNewInvoice from "../Screens/Invoice/SendNewInvoice";
import SendNewInvoiceDetails from "../Screens/Invoice/SendNewInvoiceDetails";
import CancelAnInvoice from "../Screens/Invoice/CancelAnInvoice";
import AmendAnInvoice from "../Screens/Invoice/AmendAnInvoice";
import AllInvoice from "../Screens/Invoice/AllInvoice";
import CreateNewContract from "../Screens/Contract/CreateNewContract";
import AllContract from "../Screens/Contract/AllContract";
import ContractDetails from "../Screens/Contract/ContractDetails";
import AmendContract from "../Screens/Contract/AmendContract";
import CancelContract from "../Screens/Contract/CancelContract";
import AddQualityandRebate from "../Screens/QualityandRebate/AddQualityandRebate";
import AllQualityandRebate from "../Screens/QualityandRebate/AllQualityandRebate";

// Requests & Logistics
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

// Operations: Loading & Unloading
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

// About & Info
import AboutUs from "../Screens/About/AboutUs";
import Services from "../Screens/About/Services";
import TermsAndConditions from "../Screens/About/TermsAndConditions";

/**
 * Route Mapping Array
 * Production-ready clean screen map for dynamic Stack Rendering.
 */
export const routes = [
    // Auth & Base
    { name: "Splash", component: Splash },
    { name: "Onboarding", component: Onboarding },
    { name: "Welcome", component: Welcome },
    { name: "SignUp", component: SignUp },
    { name: "SignIn", component: SignIn },
    { name: "ResetPassword", component: ResetPassword },
    { name: "DrawerNavigation", component: DrawerNavigation },

    // E-Commerce
    { name: "Orders", component: Orders },

    // User Account
    { name: "Profile", component: Profile },
    { name: "EditProfile", component: EditProfile },
    { name: "Coupons", component: Coupons },
    { name: "Address", component: Address },
    { name: "AddDeliveryAddress", component: AddDeliveryAddress },
    { name: "Items", component: Items },
    { name: "Search", component: Search },

    // UI Kit
    { name: "Components", component: Components },
    { name: "Accordion", component: AccordionScreen },
    { name: "ActionSheet", component: ActionSheet },
    { name: "ActionModals", component: ActionModals },
    { name: "Buttons", component: Buttons },
    { name: "Charts", component: Charts },
    { name: "Chips", component: Chips },
    { name: "CollapseElements", component: CollapseElements },
    { name: "DividerElements", component: DividerElements },
    { name: "FileUploads", component: FileUploads },
    { name: "Inputs", component: Inputs },
    { name: "Headers", component: Headers },
    { name: "Footers", component: Footers },
    { name: "TabStyle1", component: TabStyle1 },
    { name: "TabStyle2", component: TabStyle2 },
    { name: "TabStyle3", component: TabStyle3 },
    { name: "TabStyle4", component: TabStyle4 },
    { name: "lists", component: ListScreen },
    { name: "Paginations", component: Paginations },
    { name: "Pricings", component: Pricings },
    { name: "Snackbars", component: Snackbars },
    { name: "Socials", component: Socials },
    { name: "Swipeable", component: SwipeableScreen },
    { name: "Tabs", component: Tabs },
    { name: "Tables", component: Tables },
    { name: "Toggles", component: Toggles },

    // Masters
    { name: "AddEntity", component: AddEntity },
    { name: "AllEntity", component: AllEntity },
    { name: "AddCommodity", component: AddCommodity },
    { name: "AllCommodity", component: AllCommodity },
    { name: "AllParty", component: AllParty },
    { name: "AddParty", component: AddParty },
    { name: "AddQualityandRebate", component: AddQualityandRebate },
    { name: "AllQualityandRebate", component: AllQualityandRebate },
    { name: "AddUser", component: AddUser },
    { name: "AllUser", component: AllUser },
    { name: "AddTransporter", component: AddTransporter },
    { name: "AllTransporter", component: AllTransporter },

    // Invoices & Contracts
    { name: "SendNewInvoice", component: SendNewInvoice },
    { name: "SendNewInvoiceDetails", component: SendNewInvoiceDetails },
    { name: "CancelAnInvoice", component: CancelAnInvoice },
    { name: "AmendAnInvoice", component: AmendAnInvoice },
    { name: "AllInvoice", component: AllInvoice },
    { name: "CreateNewContract", component: CreateNewContract },
    { name: "AllContract", component: AllContract },
    { name: "ContractDetails", component: ContractDetails },
    { name: "AmendContract", component: AmendContract },
    { name: "CancelContract", component: CancelContract },

    // Logistics & Requests
    { name: "AddTransportRequest", component: AddTransportRequest },
    { name: "AllTransportRequest", component: AllTransportRequest },
    { name: "CreateTransportRequest", component: CreateTransportRequest },
    { name: "TransportRequestDetails", component: TransportRequestDetails },
    { name: "AddBilty", component: AddBilty },
    { name: "AllBilty", component: AllBilty },
    { name: "CancelRequest", component: CancelRequest },
    { name: "AmendRequest", component: AmendRequest },
    { name: "AmendRequestDetails", component: AmendRequestDetails },
    { name: "SettleRequest", component: SettleRequest },
    { name: "RaiseSettlement", component: RaiseSettlement },
    { name: "SettlementRequests", component: SettlementRequests },

    // Loading & Unloading
    { name: "UpdateLoading", component: UpdateLoading },
    { name: "AddLoading", component: AddLoading },
    { name: "AllLoading", component: AllLoading },
    { name: "LoadingDetails", component: LoadingDetails },
    { name: "UpdateNewLoading", component: UpdateNewLoading },
    { name: "AddDocumentsLoading", component: AddDocumentsLoading },
    { name: "UpdateChangeInTruck", component: UpdateChangeInTruck },
    { name: "InterimUnloadingQualityReport", component: InterimUnloadingQualityReport },
    { name: "PostUnloadingDetails", component: PostUnloadingDetails },
    { name: "PreUnloadingDetails", component: PreUnloadingDetails },
    { name: "RejectConsignments", component: RejectConsignments },
    { name: "AllUnloading", component: AllUnloading },
    { name: "UnloadingDetails", component: UnloadingDetails },

    // Info
    { name: "AboutUs", component: AboutUs },
    { name: "Services", component: Services },
    { name: "TermsAndConditions", component: TermsAndConditions },
    { name: "FAQ", component: FAQ },
];
