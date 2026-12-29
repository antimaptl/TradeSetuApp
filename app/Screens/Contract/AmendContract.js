import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { ScrollView, Text, View, TouchableOpacity, Modal, FlatList, StyleSheet, TouchableWithoutFeedback, Platform, Animated, Dimensions, Easing, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import CustomAlert from '../../components/Modal/CustomAlert';
import LocationPickerModal from '../../components/Modal/LocationPickerModal';
import RouteLocationFields from '../../components/Contract/RouteLocationFields';
import AdvanceFilter from '../../components/Filter/AdvanceFilter';
import FilterTabs from '../../components/Filter/FilterTabs';
import SearchBar from '../../components/SearchBar';
import Feather from "react-native-vector-icons/Feather";
import FeatherIcon from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { useDispatch, useSelector } from 'react-redux';
import {
    amendContractRequest,
    resetAmend
} from '../../store/slices/contract/amendContract/amendContractSlice';
import { getAllContractsRequest } from '../../store/slices/contract/allContract/allContractSlice';
import { getAllPartiesRequest } from '../../store/slices/party/allParty/allPartySlice';
import {
    getCategoriesRequest,
    getSubcategoriesRequest,
    getVarietiesRequest
} from '../../store/slices/QualityandRebate/addQualityandRebate/addQualityandRebateSlice';
import { getAllEntitiesRequest } from '../../store/slices/entity/allEntity/allEntitySlice';
import { getAllSchedulesRequest } from '../../store/slices/QualityandRebate/allQualityandRebate/allQualityandRebateSlice';
import {
    getSellerRepresentativesRequest,
    getBuyerRepresentativesRequest,
    getSellerBrokerRepresentativesRequest,
    getBuyerBrokerRepresentativesRequest,
    resetAllRepresentatives
} from '../../store/slices/contract/createNewContract/createNewContractSlice';
import axiosInstance from '../../services/api/axiosInstance';
import { getAllPartiesApi } from '../../services/api/party/allParty';
import { filterQualityRebateSchedulesApi } from '../../services/api/QualityandRebate/allQualityandRebate';
import { fetchContractRoleAndPermissions, fetchContractLoadingsSummary } from '../../services/contract/contractPermissions';

const TO_MT = {
  mt: 1, "metric tonne": 1, "metric ton": 1, tonne: 1, t: 1,
  ton: 0.907185, "short ton": 0.907185,
  quintal: 0.1, qtl: 0.1, q: 0.1,
  kg: 0.001, kilogram: 0.001, kgs: 0.001,
  g: 0.000001, gram: 0.000001,
  maund: 0.04, md: 0.04,
  bag: 0.05,
};

const toMT = (qty, unit) => {
  const q = parseFloat(qty) || 0;
  if (!q) return 0;
  const key = (unit || "mt").toString().toLowerCase().trim();
  const factor = TO_MT[key] ?? 1; // unknown unit → assume MT
  return q * factor;
};

const LabelWithIcon = ({ icon, label }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>
            {React.isValidElement(icon) ? React.cloneElement(icon, { color: COLORS.text }) : icon}
        </View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{label}</Text>
    </View>
);

const { width } = Dimensions.get('window');

const AmendContract = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();

    // Selectors
    const { contracts, isLoading: isContractsLoading } = useSelector(state => state.allContract);
    const { parties } = useSelector(state => state.allParty);
    const { categories, subcategories, varieties, isLoadingCategories } = useSelector(state => state.addQualityandRebate);
    const { entities } = useSelector(state => state.allEntity);
    const { schedules } = useSelector(state => state.allQualityandRebate);
    const { sellerRepresentatives, buyerRepresentatives, sellerBrokerRepresentatives, buyerBrokerRepresentatives } = useSelector(state => state.createNewContract);
    const {
        isAmending,
        amendSuccess,
        amendError,
    } = useSelector(state => state.amendContract);
    const authUser = useSelector(state => state.auth.user) || {};
    const companyId = authUser.company_id;

    // Search/Filters states
    const [quickSearch, setQuickSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('active');
    const [showAdvanced, setShowAdvanced] = useState(false);

    // Advanced search filter states
    const [advContractNo, setAdvContractNo] = useState('');
    const [advSeller, setAdvSeller] = useState('');
    const [advBuyer, setAdvBuyer] = useState('');
    const [advCommodity, setAdvCommodity] = useState('');
    const [advDateFrom, setAdvDateFrom] = useState('');
    const [advDateTo, setAdvDateTo] = useState('');

    // Dropdown Selection States
    const [modalVisible, setModalVisible] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(''); // field name, e.g. 'sellerFilter', 'entity_id', etc.
    const [selectedNewCommodityKey, setSelectedNewCommodityKey] = useState(null); // Track active new commodity row
    const [selectedExistingId, setSelectedExistingId] = useState(null); // Track active existing commodity row

    // Amend Modal layout states
    const [amendModalVisible, setAmendModalVisible] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const [hasLoading, setHasLoading] = useState(false);
    const [totalLoadings, setTotalLoadings] = useState(0);
    const [checkLoading, setCheckLoading] = useState(false);
    const [modalTab, setModalTab] = useState('contract'); // 'contract', 'parties', 'delivery', 'commodity'

    // Form fields in Amend Modal
    const [form, setForm] = useState({});
    const [originSuggestions, setOriginSuggestions] = useState([]);
    const [destinationSuggestions, setDestinationSuggestions] = useState([]);
    const [mapPickerField, setMapPickerField] = useState(null); // 'origin' | 'destination' | null

    const handleConfirmMapLocation = useCallback((location) => {
        if (mapPickerField === 'origin') {
            setForm(prev => ({
                ...prev,
                origin: location.address,
                origin_latitude: location.latitude,
                origin_longitude: location.longitude,
            }));
            setOriginSuggestions([]);
        } else if (mapPickerField === 'destination') {
            setForm(prev => ({
                ...prev,
                destination: location.address,
                destination_latitude: location.latitude,
                destination_longitude: location.longitude,
            }));
            setDestinationSuggestions([]);
        }
        setMapPickerField(null);
    }, [mapPickerField]);
    const [existingCommodities, setExistingCommodities] = useState([]);
    const [newCommodities, setNewCommodities] = useState([]);
    const [brokerParties, setBrokerParties] = useState([]);
    const [isLoadingBrokerParties, setIsLoadingBrokerParties] = useState(false);
    const [filteredSchedules, setFilteredSchedules] = useState([]);
    const [isLoadingFilteredSchedules, setIsLoadingFilteredSchedules] = useState(false);
    const brokerRequestIdRef = useRef(0);
    const scheduleRequestIdRef = useRef(0);

    const resolveSellerCompanyId = useCallback((contractOverride) => {
        const activeContract = contractOverride || selectedContract;
        const directCompanyId =
            activeContract?.seller_company_id ??
            activeContract?.seller?.company_id ??
            activeContract?.sellerEntity?.company_id ??
            activeContract?.seller_entity?.company_id ??
            null;
        if (directCompanyId) return directCompanyId;

        const sellerEntityId = activeContract?.seller_id || activeContract?.seller_entity_id;
        if (sellerEntityId) {
            const partyObj = (parties || []).find(p => String(p.entity_id) === String(sellerEntityId));
            const entityObj = (entities || []).find(e => String(e.id) === String(sellerEntityId));
            const resolved =
                partyObj?.entity?.company_id ??
                partyObj?.company_id ??
                partyObj?.party_company_id ??
                entityObj?.company_id ??
                null;
            if (resolved) return resolved;
        }

        return companyId || null;
    }, [selectedContract, parties, entities, companyId]);

    const fetchBrokerParties = useCallback(async () => {
        const requestId = ++brokerRequestIdRef.current;
        setIsLoadingBrokerParties(true);
        try {
            const response = await getAllPartiesApi({ status: 'active', register_type: 'Broker' });
            if (requestId !== brokerRequestIdRef.current) return;
            const data = response?.data;
            let list = [];
            if (data) {
                if (data.data && Array.isArray(data.data.parties)) list = data.data.parties;
                else if (Array.isArray(data.parties)) list = data.parties;
                else if (Array.isArray(data.data)) list = data.data;
                else if (Array.isArray(data)) list = data;
            }
            setBrokerParties(list);
        } catch (error) {
            if (requestId !== brokerRequestIdRef.current) return;
            console.error('Error fetching broker parties in AmendContract:', error?.response?.data || error?.message);
            setBrokerParties([]);
        } finally {
            if (requestId === brokerRequestIdRef.current) {
                setIsLoadingBrokerParties(false);
            }
        }
    }, []);

    const fetchFilteredSchedulesForRow = useCallback(async (commodityId, contractOverride) => {
        const sellerCompanyId = resolveSellerCompanyId(contractOverride);
        if (!sellerCompanyId || !commodityId) {
            setFilteredSchedules([]);
            return;
        }
        const requestId = ++scheduleRequestIdRef.current;
        setIsLoadingFilteredSchedules(true);
        try {
            const response = await filterQualityRebateSchedulesApi({
                company_id: sellerCompanyId,
                commodity_id: commodityId,
            });
            if (requestId !== scheduleRequestIdRef.current) return;
            const data = response?.data;
            let list = [];
            if (data) {
                if (data.data && Array.isArray(data.data.schedules)) list = data.data.schedules;
                else if (Array.isArray(data.schedules)) list = data.schedules;
                else if (Array.isArray(data.data)) list = data.data;
                else if (Array.isArray(data)) list = data;
            }
            setFilteredSchedules(list);
        } catch (error) {
            if (requestId !== scheduleRequestIdRef.current) return;
            console.error('Error fetching filtered schedules in AmendContract:', error?.response?.data || error?.message);
            setFilteredSchedules([]);
        } finally {
            if (requestId === scheduleRequestIdRef.current) {
                setIsLoadingFilteredSchedules(false);
            }
        }
    }, [resolveSellerCompanyId]);

    const getBrokerDisplayName = (brokerId) => {
        if (!brokerId) return '';
        const brokerMatch = brokerParties.find(p => String(p.entity_id) === String(brokerId));
        if (brokerMatch?.party_name) return brokerMatch.party_name;
        const partyMatch = (parties || []).find(p => String(p.entity_id) === String(brokerId));
        if (partyMatch?.party_name) return partyMatch.party_name;
        const entityMatch = (entities || []).find(e => String(e.id) === String(brokerId));
        return entityMatch?.entity_name || '';
    };

    const fetchOriginSuggestions = async (query) => {
        setForm(prev => ({ ...prev, origin: query }));
        if (query.length < 3) {
            setOriginSuggestions([]);
            return;
        }
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`, {
                headers: { 'User-Agent': 'TradeSetuApp/1.0' }
            });
            const data = await response.json();
            setOriginSuggestions(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching origin suggestions:', error);
        }
    };

    const fetchDestinationSuggestions = async (query) => {
        setForm(prev => ({ ...prev, destination: query }));
        if (query.length < 3) {
            setDestinationSuggestions([]);
            return;
        }
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`, {
                headers: { 'User-Agent': 'TradeSetuApp/1.0' }
            });
            const data = await response.json();
            setDestinationSuggestions(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching destination suggestions:', error);
        }
    };

    const slideAnim = useRef(new Animated.Value(width)).current;
    
    // Date Picker state
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [activeDateField, setActiveDateField] = useState(''); // 'from', 'to', 'form_from', 'form_to'
    const [pickerDate, setPickerDate] = useState(new Date());

    // CustomAlert States
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('info');
    const [alertConfirmHandler, setAlertConfirmHandler] = useState(null);

    const showAlert = (title, message, type = 'info', onConfirm = null) => {
        setAlertTitle(title);
        setAlertMessage(message);
        setAlertType(type);
        setAlertConfirmHandler(() => onConfirm);
        setAlertVisible(true);
    };

    // Initial Load
    useEffect(() => {
        dispatch(getAllContractsRequest());
        dispatch(getAllPartiesRequest());
        dispatch(getAllEntitiesRequest());
        dispatch(getAllSchedulesRequest());
        if (companyId) {
            dispatch(getCategoriesRequest(companyId));
        }
    }, [dispatch, companyId]);

    // Handle Amend Success/Failure
    useEffect(() => {
        if (amendSuccess) {
            showAlert("Success", "Contract Updated Successfully!", "success", () => {
                handleCloseAmendModal();
                dispatch(resetAmend());
                dispatch(getAllContractsRequest()); // Refresh list
            });
        } else if (amendError) {
            showAlert("Error", `Failed to update: ${amendError}`, "error", () => {
                dispatch(resetAmend());
            });
        }
    }, [amendSuccess, amendError, dispatch, handleCloseAmendModal]);

    // Derived Options for Dropdowns
    const options = useMemo(() => {
        const sellers = (parties || []).map(p => ({ title: p.party_name }));
        const buyers = (parties || []).map(p => ({ title: p.party_name }));
        const commodities = (categories || []).map(c => ({ title: c.category_name }));
        return { sellers, buyers, commodities };
    }, [parties, categories]);

    const amendOptions = {
        units: [
            { title: "Kilo Gram" },
            { title: "Quintal" },
            { title: "Metric Ton" },
            { title: "Litre" }
        ]
    };

    // Build lists dynamically for generic selection modal
    const getDropdownData = () => {
        if (activeDropdown === 'sellerFilter') return [{ title: 'All / Clear' }, ...options.sellers];
        if (activeDropdown === 'buyerFilter') return [{ title: 'All / Clear' }, ...options.buyers];
        if (activeDropdown === 'commodityFilter') return [{ title: 'All / Clear' }, ...options.commodities];

        // Entity / Base Fields (only show the already-selected entity)
        if (activeDropdown === 'entity_id') {
            return (entities || [])
                .filter(e => String(e.id) === String(form.entity_id))
                .map(e => ({ title: e.entity_name, value: e.id }));
        }
        if (activeDropdown === 'broker_for') {
            return [
                { title: 'Seller', value: 'Seller' },
                { title: 'Buyer', value: 'Buyer' },
                { title: 'Both', value: 'Both' }
            ];
        }
        if (activeDropdown === 'transportation_by') {
            return [
                { title: 'Truck', value: 'truck' }
            ];
        }
        if (activeDropdown === 'incoterm') {
            return [
                { title: 'Ex-Work', value: 'Ex-Work' },
                { title: 'FCA', value: 'FCA' },
                { title: 'CPT', value: 'CPT' },
                { title: 'CIP', value: 'CIP' },
                { title: 'FOR', value: 'FOR' },
                { title: 'EXW', value: 'EXW' }
            ];
        }
        if (activeDropdown === 'delivery_basis') {
            return [
                { title: 'Loading', value: 'Loading' },
                { title: 'Unloading', value: 'Unloading' }
            ];
        }
        if (activeDropdown === 'quantity_quality_final_at') {
            return [
                { title: 'Origin', value: 'Origin' },
                { title: 'Destination', value: 'Destination' }
            ];
        }
        if (activeDropdown === 'payment_term') {
            return [
                { title: 'Advance payment', value: 'Advance payment' },
                { title: 'Against delivery', value: 'Against delivery' },
                { title: 'Letter of Credit', value: 'LC' },
                { title: 'Credit', value: 'Credit' }
            ];
        }
        
        // Parties / Reps / Brokers
        if (activeDropdown === 'seller_representative_id') {
            return (sellerRepresentatives || []).map(r => ({ title: r.name || r.email, value: r.id }));
        }
        if (activeDropdown === 'buyer_representative_id') {
            return (buyerRepresentatives || []).map(r => ({ title: r.name || r.email, value: r.id }));
        }
        if (activeDropdown === 'seller_broker_id' || activeDropdown === 'buyer_broker_id') {
            return brokerParties.map(p => ({ title: p.party_name, value: p.entity_id }));
        }
        if (activeDropdown === 'seller_broker_representative_id') {
            return (sellerBrokerRepresentatives || []).map(r => ({ title: r.name || r.email, value: r.id }));
        }
        if (activeDropdown === 'buyer_broker_representative_id') {
            return (buyerBrokerRepresentatives || []).map(r => ({ title: r.name || r.email, value: r.id }));
        }
        if (activeDropdown === 'seller_brokerage_amount_unit' || activeDropdown === 'buyer_brokerage_amount_unit') {
            return [
                { title: 'Per KG', value: 'kg' },
                { title: 'Per Quintal', value: 'quintal' },
                { title: 'Per Ton', value: 'ton' },
                { title: 'Percentage (%)', value: 'percentage' },
                { title: 'Fixed Amount', value: 'fixed' }
            ];
        }

        // Commodity lists
        if (activeDropdown === 'existingPriceUnit' || activeDropdown === 'existingQuantityUnit') {
            return amendOptions.units.map(u => ({ title: u.title, value: u.title }));
        }
        if (activeDropdown === 'newCommodity') {
            return (categories || []).map(c => ({ title: c.category_name, value: c.id }));
        }
        if (activeDropdown === 'newSubcategory') {
            return (subcategories || []).map(s => ({ title: s.subcategory_name, value: s.id }));
        }
        if (activeDropdown === 'newVariety') {
            return (varieties || []).map(v => ({ title: v.variety_name, value: v.id }));
        }
        if (activeDropdown === 'newSpecRebate') {
            return [
                { title: 'As is where is basis', value: 'As is where is basis' },
                { title: 'Select from schedule list', value: 'QualityAndRebateScheduleList' },
                { title: 'Browse and upload', value: 'manual' }
            ];
        }
        if (activeDropdown === 'newQualityRebateSchedule') {
            return filteredSchedules.map(s => ({ title: s.schedule_name || s.name || `Schedule ${s.id}`, value: s.id }));
        }
        if (activeDropdown === 'newPriceUnit' || activeDropdown === 'newQuantityUnit') {
            return amendOptions.units.map(u => ({ title: u.title, value: u.title }));
        }

        return [];
    };

    const getDropdownTitle = () => {
        if (activeDropdown.includes('Filter')) return "Select Filter Option";
        if (activeDropdown.includes('unit') || activeDropdown.includes('Unit')) return "Select Unit";
        if (activeDropdown.includes('representative') || activeDropdown.includes('Rep')) return "Select Representative";
        if (activeDropdown.includes('broker_id')) return "Select Broker Entity";
        return `Select ${activeDropdown.replace('_', ' ').toUpperCase()}`;
    };

    // Filtered Results
    const filteredResults = useMemo(() => {
        let list = [...contracts];

        // 1. Status filter
        if (statusFilter !== 'all') {
            list = list.filter(item => {
                const itemStatus = (item.status || '').toLowerCase();
                return itemStatus === statusFilter;
            });
        }

        // 2. Quick Search (search by contract no, buyer, seller)
        if (quickSearch.trim()) {
            const q = quickSearch.toLowerCase();
            list = list.filter(item => 
                (item.contract_number || item.id || '').toString().toLowerCase().includes(q) ||
                (item.seller_name || item.seller || '').toLowerCase().includes(q) ||
                (item.buyer_name || item.buyer || '').toLowerCase().includes(q)
            );
        }

        // 3. Advanced Filters
        if (advContractNo.trim()) {
            list = list.filter(item => 
                (item.contract_number || item.id || '').toString().toLowerCase().includes(advContractNo.toLowerCase())
            );
        }
        if (advSeller) {
            list = list.filter(item => 
                (item.seller_name || item.seller || '').toLowerCase() === advSeller.toLowerCase()
            );
        }
        if (advBuyer) {
            list = list.filter(item => 
                (item.buyer_name || item.buyer || '').toLowerCase() === advBuyer.toLowerCase()
            );
        }
        if (advCommodity) {
            list = list.filter(item => {
                const cmds = item.commodityDetails || item.commodity_details || [];
                const itemCommodity0 = (item.commodity_name || item.commodity || (cmds[0]?.commodity_name) || '').toLowerCase();
                return itemCommodity0 === advCommodity.toLowerCase() || cmds.some(c => (c.commodity_name || '').toLowerCase() === advCommodity.toLowerCase());
            });
        }
        if (advDateFrom) {
            list = list.filter(item => {
                const itemDate = new Date(item.created_at || item.createdAt);
                return !isNaN(itemDate.getTime()) && itemDate >= new Date(advDateFrom);
            });
        }
        if (advDateTo) {
            list = list.filter(item => {
                const itemDate = new Date(item.created_at || item.createdAt);
                return !isNaN(itemDate.getTime()) && itemDate <= new Date(advDateTo);
            });
        }

        return list;
    }, [contracts, statusFilter, quickSearch, advContractNo, advSeller, advBuyer, advCommodity, advDateFrom, advDateTo]);

    // --- Handlers ---

    const handleClearAdvanced = () => {
        setAdvContractNo('');
        setAdvSeller('');
        setAdvBuyer('');
        setAdvCommodity('');
        setAdvDateFrom('');
        setAdvDateTo('');
        setQuickSearch('');
    };

    // Generic Dropdown trigger
    const openDropdown = (type) => {
        if (type === 'seller_broker_id' || type === 'buyer_broker_id') {
            fetchBrokerParties();
        } else if (type === 'newCommodity') {
            const sellerCompanyId = resolveSellerCompanyId();
            if (sellerCompanyId) {
                dispatch(getCategoriesRequest(sellerCompanyId));
            }
        }
        setActiveDropdown(type);
        setModalVisible(true);
    };

    const setF = (key, val) => {
        setForm(p => ({ ...p, [key]: val }));
    };

    // Broker For change: auto-set seller/buyer broker based on selection
    const handleBrokerForChange = (val) => {
        setF("broker_for", val || "");
        if (!val) return;
        const entityId = form.entity_id;
        if (!entityId) return;

        if (val === "Both") {
            setForm(prev => ({
                ...prev, broker_for: val,
                seller_broker_id: entityId, buyer_broker_id: entityId,
                seller_broker_representative_id: "", buyer_broker_representative_id: "",
            }));
            dispatch(getSellerBrokerRepresentativesRequest({ entityId }));
            dispatch(getBuyerBrokerRepresentativesRequest({ entityId }));
        } else if (val === "Seller") {
            setForm(prev => ({
                ...prev, broker_for: val,
                seller_broker_id: entityId, seller_broker_representative_id: "",
                buyer_broker_id: "", buyer_broker_representative_id: "",
            }));
            dispatch(getSellerBrokerRepresentativesRequest({ entityId }));
        } else if (val === "Buyer") {
            setForm(prev => ({
                ...prev, broker_for: val,
                buyer_broker_id: entityId, buyer_broker_representative_id: "",
                seller_broker_id: "", seller_broker_representative_id: "",
            }));
            dispatch(getBuyerBrokerRepresentativesRequest({ entityId }));
        }
    };

    // Seller broker change
    const handleSellerBrokerChange = (val) => {
        setForm(prev => ({ ...prev, seller_broker_id: val || "", seller_broker_representative_id: "" }));
        if (val) dispatch(getSellerBrokerRepresentativesRequest({ entityId: val }));
    };

    // Buyer broker change
    const handleBuyerBrokerChange = (val) => {
        setForm(prev => ({ ...prev, buyer_broker_id: val || "", buyer_broker_representative_id: "" }));
        if (val) dispatch(getBuyerBrokerRepresentativesRequest({ entityId: val }));
    };

    // Generic select option
    const handleSelectOption = (item) => {
        const val = item.title === 'All / Clear' ? '' : item.title;
        const rawVal = item.value !== undefined ? item.value : val;

        // Search Filters
        if (activeDropdown === 'sellerFilter') setAdvSeller(val);
        else if (activeDropdown === 'buyerFilter') setAdvBuyer(val);
        else if (activeDropdown === 'commodityFilter') setAdvCommodity(val);

        // Form Fields (Generic set)
        else if (activeDropdown === 'broker_for') handleBrokerForChange(rawVal);
        else if (activeDropdown === 'seller_broker_id') handleSellerBrokerChange(rawVal);
        else if (activeDropdown === 'buyer_broker_id') handleBuyerBrokerChange(rawVal);
        
        else if (activeDropdown === 'existingPriceUnit') {
            setExistingCommodities(prev => prev.map(ec => ec.id === selectedExistingId ? { ...ec, _newPriceUnit: rawVal } : ec));
        }
        else if (activeDropdown === 'existingQuantityUnit') {
            setExistingCommodities(prev => prev.map(ec => ec.id === selectedExistingId ? { ...ec, quantity_unit: rawVal } : ec));
        }

        // New Commodity Row fields
        else if (activeDropdown === 'newCommodity') {
            setNewCommodities(prev => prev.map(nc => nc._key === selectedNewCommodityKey ? { ...nc, commodity_id: rawVal, commodity_subcategory_id: "", commodity_variety_id: "", quality_rebate_schedule_id: "", quality_rebate_schedule_name: "" } : nc));
            dispatch(getSubcategoriesRequest(rawVal));
            fetchFilteredSchedulesForRow(rawVal);
        }
        else if (activeDropdown === 'newSubcategory') {
            setNewCommodities(prev => prev.map(nc => nc._key === selectedNewCommodityKey ? { ...nc, commodity_subcategory_id: rawVal, commodity_variety_id: "" } : nc));
            dispatch(getVarietiesRequest(rawVal));
        }
        else if (activeDropdown === 'newVariety') {
            setNewCommodities(prev => prev.map(nc => nc._key === selectedNewCommodityKey ? { ...nc, commodity_variety_id: rawVal } : nc));
        }
        else if (activeDropdown === 'newSpecRebate') {
            setNewCommodities(prev => prev.map(nc => nc._key === selectedNewCommodityKey ? { ...nc, specificationrebateschedule: rawVal } : nc));
        }
        else if (activeDropdown === 'newQualityRebateSchedule') {
            setNewCommodities(prev => prev.map(nc => nc._key === selectedNewCommodityKey ? { ...nc, quality_rebate_schedule_id: rawVal, quality_rebate_schedule_name: item.title } : nc));
        }
        else if (activeDropdown === 'newPriceUnit') {
            setNewCommodities(prev => prev.map(nc => nc._key === selectedNewCommodityKey ? { ...nc, price_unit: rawVal } : nc));
        }
        else if (activeDropdown === 'newQuantityUnit') {
            setNewCommodities(prev => prev.map(nc => nc._key === selectedNewCommodityKey ? { ...nc, quantity_unit: rawVal } : nc));
        }
        else {
            // General Form inputs
            setF(activeDropdown, rawVal);
        }

        setModalVisible(false);
    };

    // Date Picker
    const openDatePicker = (field) => {
        setActiveDateField(field);
        let currentDate = new Date();
        let dateString = '';
        if (field === 'from') dateString = advDateFrom;
        else if (field === 'to') dateString = advDateTo;
        else if (field === 'form_from') dateString = form.delivery_period_from;
        else if (field === 'form_to') dateString = form.delivery_period_to;

        if (dateString) {
            const parsedDate = new Date(dateString);
            if (!isNaN(parsedDate.getTime())) {
                currentDate = parsedDate;
            }
        }
        setPickerDate(currentDate);
        setShowDatePicker(true);
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setShowDatePicker(false);
            const formatted = format(selectedDate, 'yyyy-MM-dd');
            if (activeDateField === 'from') setAdvDateFrom(formatted);
            else if (activeDateField === 'to') setAdvDateTo(formatted);
            else if (activeDateField === 'form_from') setF('delivery_period_from', formatted);
            else if (activeDateField === 'form_to') setF('delivery_period_to', formatted);
        } else {
            setShowDatePicker(false);
        }
    };

    // --- Commodities handlers ---
    const toggleRemove = (id) => {
        if (hasLoading) return;
        setExistingCommodities(prev => prev.map(ec =>
            ec.id === id ? { ...ec, _action: ec._action === 'remove' ? 'keep' : 'remove' } : ec
        ));
    };

    const updateExistingQty = (id, val) => {
        setExistingCommodities(prev => prev.map(ec =>
            ec.id === id ? { ...ec, _newQty: val } : ec
        ));
    };

    const updateExistingPrice = (id, val) => {
        setExistingCommodities(prev => prev.map(ec =>
            ec.id === id ? { ...ec, _newPrice: val } : ec
        ));
    };

    const updateExistingTolerance = (id, val) => {
        setExistingCommodities(prev => prev.map(ec =>
            ec.id === id ? { ...ec, _newTolerance: val } : ec
        ));
    };

    const clampExistingQty = (id) => {
        setExistingCommodities(prev => prev.map(ec => {
            if (ec.id !== id) return ec;
            const minQty = (hasLoading && ec._loadedQty > 0) ? ec._loadedQty : 0;
            const numVal = parseFloat(ec._newQty);
            const clamped = !isNaN(numVal) && numVal < minQty ? String(minQty) : ec._newQty;
            return { ...ec, _newQty: clamped };
        }));
    };

    const addNewCommodityRow = () => {
        setNewCommodities(prev => [...prev, {
            _key: Date.now() + Math.random(),
            commodity_id: "",
            commodity_subcategory_id: "",
            commodity_variety_id: "",
            specificationrebateschedule: "",
            quality_rebate_schedule_id: "",
            price: "",
            price_unit: "",
            quantity: "",
            quantity_unit: "",
            quantity_tolerance: ""
        }]);
    };

    const removeNewCommodityRow = (key) => {
        setNewCommodities(prev => prev.filter(nc => nc._key !== key));
    };

    const updateNewCommodityField = (key, field, val) => {
        setNewCommodities(prev => prev.map(nc => nc._key === key ? { ...nc, [field]: val } : nc));
    };

    // --- Amend Modal Loading ---

    const handleOpenAmendModal = async (contract) => {
        if (!contract?.id) return;
        setCheckLoading(true);

        // 1. Role permission check (only broker with can_amend permission)
        try {
            const roleInfo = await fetchContractRoleAndPermissions(contract.id);
            if (!roleInfo.canAmend) {
                showAlert(
                    "Permission Denied",
                    `${roleInfo.roleLabel} does not have permission to amend this contract. Only a Broker with amend permission can amend.`,
                    "warning"
                );
                setCheckLoading(false);
                return;
            }
        } catch (err) {
            console.error("Role check error:", err);
            showAlert("Error", err?.response?.data?.message || "Failed to verify your role for this contract.", "error");
            setCheckLoading(false);
            return;
        }

        setSelectedContract(contract);

        // Pre-fill form
        setForm({
            broker_for:                    contract.broker_for || "",
            transportation_by:             contract.transportation_by ? contract.transportation_by.toLowerCase() : "",
            incoterm:                      contract.incoterm || "",
            origin:                        contract.origin || "",
            origin_latitude:               contract.origin_latitude || "",
            origin_longitude:              contract.origin_longitude || "",
            destination:                   contract.destination || "",
            destination_latitude:          contract.destination_latitude || "",
            destination_longitude:         contract.destination_longitude || "",
            delivery_period_from:          contract.delivery_period_from ? contract.delivery_period_from.split('T')[0] : "",
            delivery_period_to:            contract.delivery_period_to   ? contract.delivery_period_to.split('T')[0]   : "",
            delivery_basis:                contract.delivery_basis || "",
            quantity_quality_final_at:     contract.quantity_quality_final_at || "",
            payment_term:                  contract.payment_term || "",
            others_terms:                  contract.others_terms || "",
            entity_id:                     contract.entity_id || "",
            seller_representative_id:      contract.seller_representative_id || contract.seller_representative || "",
            seller_broker_id:              contract.seller_broker_id || "",
            seller_broker_representative_id: contract.seller_broker_representative_id || contract.seller_broker_representative || "",
            seller_brokerage_amount:       contract.seller_brokerage_amount || "",
            seller_brokerage_amount_unit:  contract.seller_brokerage_amount_unit || "",
            buyer_representative_id:       contract.buyer_representative_id || contract.buyer_representative || "",
            buyer_broker_id:               contract.buyer_broker_id || "",
            buyer_broker_representative_id: contract.buyer_broker_representative_id || contract.buyer_broker_representative || "",
            buyer_brokerage_amount:        contract.buyer_brokerage_amount || "",
            buyer_brokerage_amount_unit:   contract.buyer_brokerage_amount_unit || "",
        });

        // Representatives fetch
        if (contract.seller_id) dispatch(getSellerRepresentativesRequest({ entityId: contract.seller_id }));
        if (contract.buyer_id) dispatch(getBuyerRepresentativesRequest({ entityId: contract.buyer_id }));
        if (contract.seller_broker_id) dispatch(getSellerBrokerRepresentativesRequest({ entityId: contract.seller_broker_id }));
        if (contract.buyer_broker_id) dispatch(getBuyerBrokerRepresentativesRequest({ entityId: contract.buyer_broker_id }));

        // Fetch filtered broker parties & seller-scoped commodity categories (same APIs as CreateNewContract)
        fetchBrokerParties();
        const sellerCompanyId = resolveSellerCompanyId(contract);
        if (sellerCompanyId) {
            dispatch(getCategoriesRequest(sellerCompanyId));
        }
        setFilteredSchedules([]);

        // Commodities prefill
        const cmds = contract.commodityDetails || contract.commodity_details || [];
        setExistingCommodities(cmds.map(cd => ({
            id: cd.id,
            commodity_id:             cd.commodity_id || cd.commodity_category_id || null,
            commodity_name:           cd.commodity_name,
            commodity_subcategory_name: cd.commodity_subcategory_name,
            commodity_variety_name:   cd.commodity_variety_name,
            quantity:                 cd.quantity || "",
            quantity_unit:            cd.quantity_unit || "",
            price:                    cd.price || "",
            price_unit:               cd.price_unit || "",
            quantity_tolerance:       cd.quantity_tolerance !== null && cd.quantity_tolerance !== undefined ? String(cd.quantity_tolerance) : "",
            _loadedQty:               parseFloat(cd.loaded_quantity || cd.loaded_qty || 0),
            _action:                  "keep",
            _newQty:                  String(cd.quantity || ""),
            _newPrice:                String(cd.price || ""),
            _newPriceUnit:            cd.price_unit || "",
            _newTolerance:            cd.quantity_tolerance !== null && cd.quantity_tolerance !== undefined ? String(cd.quantity_tolerance) : "",
        })));
        setNewCommodities([]);

        try {
            // 2. Load check
            const { loadings: loadingsList, totalLoadings: count, hasLoading: checkHasLoading } = await fetchContractLoadingsSummary(contract.id);
            setTotalLoadings(count);
            setHasLoading(checkHasLoading);
            if (checkHasLoading) {
                setModalTab('delivery');
            } else {
                setModalTab('contract');
            }

            // Aggregate loaded quantities per category ID
            const loadedMap = {};
            loadingsList.forEach(loading => {
                (loading.loadingCommodityDetails || []).forEach(lcd => {
                    const catId = lcd.commodity_category_id;
                    if (catId != null) {
                        loadedMap[catId] = (loadedMap[catId] || 0) + parseFloat(lcd.loaded_quantity || 0);
                    }
                });
            });

            // Patch existing commodities
            setExistingCommodities(prev => prev.map(ec => ({
                ...ec,
                _loadedQty: ec.commodity_id != null ? (loadedMap[ec.commodity_id] || 0) : ec._loadedQty
            })));
        } catch (err) {
            console.error("Loadings check error:", err);
        } finally {
            setCheckLoading(false);
        }

        setAmendModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    };

    const handleCloseAmendModal = useCallback(() => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setAmendModalVisible(false);
            setSelectedContract(null);
            setOriginSuggestions([]);
            setDestinationSuggestions([]);
            setMapPickerField(null);
            setFilteredSchedules([]);
            dispatch(resetAllRepresentatives());
            if (companyId) {
                dispatch(getCategoriesRequest(companyId));
            }
        });
    }, [slideAnim, dispatch, companyId]);

    const handleUpdateContract = () => {
        if (!selectedContract) return;

        if (!form.delivery_period_from || !form.delivery_period_to) {
            showAlert("Validation", "Delivery period from and to are required.", "warning");
            return;
        }

        const contractChanges = {};

        if (!hasLoading) {
            const allFields = [
                "broker_for", "transportation_by", "incoterm", "origin", "origin_latitude", "origin_longitude",
                "destination", "destination_latitude", "destination_longitude",
                "delivery_basis", "quantity_quality_final_at",
                "entity_id", "seller_representative_id", "seller_broker_id", "seller_broker_representative_id",
                "seller_brokerage_amount", "seller_brokerage_amount_unit",
                "buyer_representative_id", "buyer_broker_id", "buyer_broker_representative_id",
                "buyer_brokerage_amount", "buyer_brokerage_amount_unit",
            ];
            const origMap = {
                broker_for:                        selectedContract.broker_for || "",
                transportation_by:                 selectedContract.transportation_by ? selectedContract.transportation_by.toLowerCase() : "",
                incoterm:                          selectedContract.incoterm || "",
                origin:                            selectedContract.origin || "",
                origin_latitude:                   String(selectedContract.origin_latitude || ""),
                origin_longitude:                  String(selectedContract.origin_longitude || ""),
                destination:                       selectedContract.destination || "",
                destination_latitude:              String(selectedContract.destination_latitude || ""),
                destination_longitude:             String(selectedContract.destination_longitude || ""),
                delivery_basis:                    selectedContract.delivery_basis || "",
                quantity_quality_final_at:         selectedContract.quantity_quality_final_at || "",
                entity_id:                         String(selectedContract.entity_id || ""),
                seller_representative_id:          String(selectedContract.seller_representative_id || selectedContract.seller_representative || ""),
                seller_broker_id:                  String(selectedContract.seller_broker_id || ""),
                seller_broker_representative_id:   String(selectedContract.seller_broker_representative_id || selectedContract.seller_broker_representative || ""),
                seller_brokerage_amount:           String(selectedContract.seller_brokerage_amount || ""),
                seller_brokerage_amount_unit:      selectedContract.seller_brokerage_amount_unit || "",
                buyer_representative_id:           String(selectedContract.buyer_representative_id || selectedContract.buyer_representative || ""),
                buyer_broker_id:                   String(selectedContract.buyer_broker_id || ""),
                buyer_broker_representative_id:    String(selectedContract.buyer_broker_representative_id || selectedContract.buyer_broker_representative || ""),
                buyer_brokerage_amount:            String(selectedContract.buyer_brokerage_amount || ""),
                buyer_brokerage_amount_unit:       selectedContract.buyer_brokerage_amount_unit || "",
            };
            allFields.forEach(k => {
                const fv = form[k];
                if (fv !== "" && fv !== null && fv !== undefined && String(fv) !== String(origMap[k] ?? "")) {
                    contractChanges[k] = fv;
                }
            });
        }

        const delivPayOrig = {
            delivery_period_from: selectedContract.delivery_period_from ? selectedContract.delivery_period_from.split('T')[0] : "",
            delivery_period_to:   selectedContract.delivery_period_to   ? selectedContract.delivery_period_to.split('T')[0]   : "",
            payment_term:         selectedContract.payment_term || "",
            others_terms:         selectedContract.others_terms || "",
        };
        const allowedDeliveryFields = hasLoading
            ? ["delivery_period_from", "delivery_period_to"]
            : ["delivery_period_from", "delivery_period_to", "payment_term", "others_terms"];
        allowedDeliveryFields.forEach(k => {
            const fv = form[k];
            if (fv !== undefined && String(fv) !== String(delivPayOrig[k])) {
                contractChanges[k] = fv;
            }
        });

        // Build commodityChanges
        const commodityChanges = [];

        existingCommodities.forEach(ec => {
            if (ec._action === "remove") {
                commodityChanges.push({ type: "remove", commodity_detail_id: ec.id });
            } else {
                const origQty = parseFloat(ec.quantity) || 0;
                const newQty  = parseFloat(ec._newQty) || 0;
                const origPrice = parseFloat(ec.price) || 0;
                const newPrice  = parseFloat(ec._newPrice) || 0;
                const origPriceUnit = String(ec.price_unit || "");
                const newPriceUnit  = String(ec._newPriceUnit || "");
                const isPriceLocked = hasLoading && (parseFloat(ec._loadedQty) || 0) > 0;

                const updatePayload = { type: "update", commodity_detail_id: ec.id };
                let hasAnyChange = false;

                if (newQty !== origQty) {
                    updatePayload.quantity = newQty;
                    hasAnyChange = true;
                }
                if (!isPriceLocked && newPrice !== origPrice) {
                    updatePayload.price = newPrice;
                    hasAnyChange = true;
                }
                if (!isPriceLocked && newPriceUnit !== origPriceUnit) {
                    updatePayload.price_unit = newPriceUnit;
                    hasAnyChange = true;
                }
                const origTolStr = ec.quantity_tolerance !== null && ec.quantity_tolerance !== undefined ? String(ec.quantity_tolerance) : "";
                const newTolStr = String(ec._newTolerance ?? "").trim();
                const origTol = parseFloat(origTolStr);
                const newTol = parseFloat(newTolStr);
                const tolChanged = newTolStr !== origTolStr && (
                    (isNaN(origTol) && !isNaN(newTol)) ||
                    (!isNaN(origTol) && isNaN(newTol)) ||
                    (!isNaN(origTol) && !isNaN(newTol) && newTol !== origTol)
                );
                if (!isPriceLocked && tolChanged && !isNaN(newTol)) {
                    updatePayload.quantity_tolerance = newTol;
                    hasAnyChange = true;
                }

                if (hasAnyChange) {
                    commodityChanges.push(updatePayload);
                }
            }
        });

        newCommodities.forEach(nc => {
            if (!nc.commodity_id) return;
            commodityChanges.push({
                type: "add",
                commodityDetail: {
                    commodity_id:                 parseInt(nc.commodity_id),
                    commodity_subcategory_id:     nc.commodity_subcategory_id ? parseInt(nc.commodity_subcategory_id) : undefined,
                    commodity_variety_id:         nc.commodity_variety_id     ? parseInt(nc.commodity_variety_id)     : undefined,
                    quality_rebate_schedule_type: nc.specificationrebateschedule || undefined,
                    quality_rebate_schedule_id:   nc.specificationrebateschedule === "QualityAndRebateScheduleList" && nc.quality_rebate_schedule_id
                        ? parseInt(nc.quality_rebate_schedule_id) : undefined,
                    price:                        parseFloat(nc.price)    || 0,
                    price_unit:                   nc.price_unit,
                    quantity:                     parseFloat(nc.quantity) || 0,
                    quantity_unit:                nc.quantity_unit,
                    quantity_tolerance:           nc.quantity_tolerance ? parseFloat(nc.quantity_tolerance) : undefined,
                },
            });
        });

        const payload = {
            contract_id: selectedContract.id,
            contractChanges,
            commodityChanges,
        };

        dispatch(amendContractRequest(payload));
    };

    const renderResultItem = ({ item }) => {
        const contractId = item.contract_number || item.id;
        const status = item.status || 'Active';
        const buyerName = item.buyer_name || item.buyer || '-';
        const sellerName = item.seller_name || item.seller || '-';
        const commodityDetails = item.commodityDetails || [];
        const totalQty = commodityDetails.reduce((sum, c) => sum + toMT(c.quantity, c.quantity_unit), 0);
        const period = (item.delivery_period_from && item.delivery_period_to)
            ? `${item.delivery_period_from.split('T')[0]} - ${item.delivery_period_to.split('T')[0]}`
            : '-';

        return (
            <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15, paddingHorizontal: 15, paddingVertical: 15 }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, fontSize: 16 }}>{contractId}</Text>
                    <View style={{ backgroundColor: status === 'active' || status === 'Active' ? COLORS.successLight : (status === 'Pending' ? COLORS.orangeBg : COLORS.dangerLight), paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 }}>
                        <Text style={{ ...FONTS.fontXs, color: status === 'active' || status === 'Active' ? COLORS.success : (status === 'Pending' ? COLORS.orangeText : COLORS.danger), fontWeight: '700' }}>{status.toUpperCase()}</Text>
                    </View>
                </View>

                <View style={{ gap: 8 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Buyer:</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{buyerName}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Seller:</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{sellerName}</Text>
                    </View>
                    
                    {/* Multiple Commodities */}
                    <View style={{ marginVertical: 4 }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13, marginBottom: 6 }}>Commodities:</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                            {commodityDetails.map((c, ci) => (
                                <View
                                    key={ci}
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        paddingHorizontal: 8,
                                        paddingVertical: 4,
                                        borderRadius: 12,
                                        backgroundColor: '#f3f4f8',
                                        borderWidth: 1,
                                        borderColor: '#e9ecef',
                                        gap: 4,
                                    }}
                                >
                                    <Feather name="package" size={10} color="#556ee6" />
                                    <Text style={{ ...FONTS.fontXs, fontWeight: '600', color: '#556ee6', fontSize: 11 }}>
                                        {c.commodity_name || 'Commodity'}
                                    </Text>
                                    {c.price ? (
                                        <Text style={{ ...FONTS.fontXs, fontWeight: '500', color: '#374151', fontSize: 11 }}>
                                            · ₹{c.price}/{c.price_unit || 'MT'}
                                        </Text>
                                    ) : null}
                                    {c.quantity ? (
                                        <Text style={{ ...FONTS.fontXs, fontWeight: '500', color: '#6b7280', fontSize: 11 }}>
                                            ({c.quantity} {c.quantity_unit || 'MT'})
                                        </Text>
                                    ) : null}
                                </View>
                            ))}
                        </View>
                    </View>

                    {totalQty > 0 && (
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                            <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Total Qty (MT):</Text>
                            <View style={{ backgroundColor: '#eef2ff', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                                <Text style={{ ...FONTS.fontXs, color: '#4f46e5', fontWeight: '700' }}>{totalQty.toFixed(2)} MT</Text>
                            </View>
                        </View>
                    )}

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Period:</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{period}</Text>
                    </View>
                </View>

                {/* Actions */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, gap: 10, borderTopWidth: 1, borderTopColor: COLORS.borderColor, paddingTop: 10 }}>

                    <View style={{ width: 100, }}>
                        <TouchableOpacity
                            onPress={() => navigation.navigate('ContractDetails', { contractId: item.id || item.contract_id })}
                            style={{
                                flex: 1,
                                backgroundColor: COLORS.input,
                                paddingVertical: 8,
                                borderRadius: 8,
                                alignItems: 'center',
                                flexDirection: 'row',
                                justifyContent: 'center',
                                gap: 5
                            }}
                        >
                            <Feather name="eye" size={16} color={COLORS.text} />
                            <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.text }}>View</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ width: 100 }}>
                        <TouchableOpacity
                            onPress={() => handleOpenAmendModal(item)}
                            disabled={status.toLowerCase() === 'cancelled' || isAmending}
                            style={{
                                paddingVertical: 8,
                                backgroundColor: COLORS.secondary,
                                borderRadius: 6,
                                alignItems: 'center'
                            }}
                        >
                            <Text style={{ ...FONTS.font, color: COLORS.white }}>Amend</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Amend Contract'} />

            {/* FIXED TOP FILTER BAR */}
            <View style={{ backgroundColor: COLORS.white, padding: 15, borderBottomWidth: 1, borderBottomColor: COLORS.borderColorLight }}>
                <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 12 }}>
                    {/* Search Input */}
                    <SearchBar
                        placeholder="Search by contract no., seller..."
                        value={quickSearch}
                        onChangeText={setQuickSearch}
                        containerStyle={{ flex: 1 }}
                    />

                    {/* Advanced Filter Button */}
                    <TouchableOpacity
                        onPress={() => setShowAdvanced(!showAdvanced)}
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                            paddingHorizontal: 12,
                            height: 42,
                            borderRadius: 8,
                            borderWidth: 1,
                            borderColor: '#e9ecef',
                            backgroundColor: showAdvanced ? COLORS.primary : '#f3f4f8'
                        }}
                    >
                        <FeatherIcon name="sliders" size={14} color={showAdvanced ? COLORS.white : '#6b7280'} />
                        <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: showAdvanced ? COLORS.white : '#6b7280' }}>Filters</Text>
                        <FeatherIcon name={showAdvanced ? "chevron-up" : "chevron-down"} size={14} color={showAdvanced ? COLORS.white : '#6b7280'} />
                    </TouchableOpacity>
                </View>

                {/* Status Segment Tabs */}
                <FilterTabs
                    tabs={[
                        { key: 'all',       label: 'All',           icon: 'layers' },
                        { key: 'active',    label: 'Active',        icon: 'check-circle' },
                        { key: 'pending',   label: 'Pending',       icon: 'clock' },
                        { key: 'completed', label: 'Completed',     icon: 'archive' },
                        { key: 'cancelled', label: 'Cancelled',     icon: 'x-circle' },
                        { key: 'amendment_pending', label: 'Amend Pending', icon: 'edit' },
                    ]}
                    activeTab={statusFilter}
                    onTabPress={setStatusFilter}
                    containerStyle={{ backgroundColor: 'transparent', paddingVertical: 0 }}
                    scrollContainerStyle={{ paddingHorizontal: 0 }}
                />
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 50, paddingHorizontal: 15, paddingTop: 15 }}>

                {/* Collapsible Advanced Search Panel */}
                <AdvanceFilter
                    visible={showAdvanced}
                    onClose={() => setShowAdvanced(false)}
                    parties={parties}
                    commodities={categories}
                    onApply={(filters) => {
                        setAdvContractNo(filters.contract_number || '');
                        setAdvSeller(filters.seller_name || '');
                        setAdvBuyer(filters.buyer_name || '');
                        setAdvCommodity(filters.commodity || '');
                        setAdvDateFrom(filters.from_date || '');
                        setAdvDateTo(filters.to_date || '');
                        setShowAdvanced(false);
                    }}
                />

                {/* Results Section */}
                <View>
                    <Text style={{ ...FONTS.h6, marginBottom: 15, color: COLORS.title }}>
                        {`Contracts (${filteredResults.length})`}
                    </Text>

                    {isContractsLoading ? (
                        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
                    ) : filteredResults.length === 0 ? (
                        <View style={{ alignItems: 'center', marginTop: 20 }}>
                            <Text style={{ ...FONTS.font, color: COLORS.text }}>No contracts found.</Text>
                        </View>
                    ) : (
                        filteredResults.map((item, index) => (
                            <View key={index}>
                                {renderResultItem({ item })}
                            </View>
                        ))
                    )}
                </View>

            </ScrollView>

            {/* Selection Dropdown List Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
                        <View style={{ backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: SIZES.height * 0.7 }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>{getDropdownTitle()}</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}>
                                    <FeatherIcon name="x" size={24} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>
                            {(activeDropdown === 'seller_broker_id' || activeDropdown === 'buyer_broker_id') && isLoadingBrokerParties ? (
                                <View style={{ padding: 25, alignItems: 'center' }}>
                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                    <Text style={{ ...FONTS.fontSm, color: COLORS.label, marginTop: 8 }}>Loading brokers...</Text>
                                </View>
                            ) : activeDropdown === 'newCommodity' && isLoadingCategories ? (
                                <View style={{ padding: 25, alignItems: 'center' }}>
                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                    <Text style={{ ...FONTS.fontSm, color: COLORS.label, marginTop: 8 }}>Loading commodities...</Text>
                                </View>
                            ) : activeDropdown === 'newQualityRebateSchedule' && isLoadingFilteredSchedules ? (
                                <View style={{ padding: 25, alignItems: 'center' }}>
                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                    <Text style={{ ...FONTS.fontSm, color: COLORS.label, marginTop: 8 }}>Loading schedules...</Text>
                                </View>
                            ) : (
                                <FlatList
                                    data={getDropdownData()}
                                    keyExtractor={(item, index) => index.toString()}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity
                                            style={{ paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}
                                            onPress={() => handleSelectOption(item)}
                                        >
                                            <Text style={{ ...FONTS.font, color: COLORS.text }}>{item.title}</Text>
                                        </TouchableOpacity>
                                    )}
                                    ListEmptyComponent={
                                        <Text style={{ ...FONTS.font, color: COLORS.label, textAlign: 'center', paddingVertical: 20 }}>
                                            No options found
                                        </Text>
                                    }
                                />
                            )}
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* FULLY ALIGNED AMEND MODAL - SIDE SLIDE IN */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={amendModalVisible}
                onRequestClose={handleCloseAmendModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                    <TouchableWithoutFeedback onPress={handleCloseAmendModal}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>

                    <Animated.View style={{
                        width: '94%',
                        maxWidth: 480,
                        height: '84%',
                        backgroundColor: COLORS.white,
                        borderRadius: 20,
                        padding: 20,
                        transform: [{ translateX: slideAnim }],
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                        maxHeight: '90%'
                    }}>
                        {/* Modal Header */}
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                            <Text style={{ ...FONTS.h5, color: COLORS.title }}>Amend Contract - {selectedContract?.contract_number || selectedContract?.id}</Text>
                            <TouchableOpacity onPress={handleCloseAmendModal} style={{ height: 36, width: 36, borderRadius: 18, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' }}>
                                <Feather name="x" size={20} color={COLORS.title} />
                            </TouchableOpacity>
                        </View>

                        {checkLoading ? (
                            <View style={{ height: 300, justifyContent: 'center', alignItems: 'center' }}>
                                <ActivityIndicator size="large" color={COLORS.primary} />
                                <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Checking contract loaders...</Text>
                            </View>
                        ) : (
                            <View style={{ flex: 1 }}>
                                {/* Info Banner */}
                                <View style={{
                                    backgroundColor: hasLoading ? '#fff8e6' : '#e6f9f6',
                                    borderWidth: 1,
                                    borderColor: hasLoading ? '#f1b44c' : '#0ab39c',
                                    padding: 12,
                                    borderRadius: 8,
                                    marginBottom: 15,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    gap: 10
                                }}>
                                    <Feather name={hasLoading ? "truck" : "info"} size={18} color={hasLoading ? '#f1b44c' : '#0ab39c'} />
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: hasLoading ? '#92600a' : '#056b53' }}>
                                            {hasLoading ? `Loading Exists (${totalLoadings} loading${totalLoadings === 1 ? '' : 's'})` : "No Loadings Yet"}
                                        </Text>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontSize: 11, marginTop: 2, lineHeight: 14 }}>
                                            {hasLoading ? "Only delivery period and commodity additions/quantity (>= loaded qty) are allowed." : "All contract fields except seller/buyer party are editable."}
                                        </Text>
                                    </View>
                                </View>

                                {/* Tabs selection */}
                                <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: COLORS.borderColor, marginBottom: 15 }}>
                                    {!hasLoading && (
                                        <>
                                            <TouchableOpacity onPress={() => setModalTab('contract')} style={{ paddingBottom: 10, flex: 1, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: modalTab === 'contract' ? COLORS.primary : 'transparent' }}>
                                                <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: modalTab === 'contract' ? COLORS.primary : COLORS.text }}>Contract</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity onPress={() => setModalTab('parties')} style={{ paddingBottom: 10, flex: 1, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: modalTab === 'parties' ? COLORS.primary : 'transparent' }}>
                                                <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: modalTab === 'parties' ? COLORS.primary : COLORS.text }}>Parties</Text>
                                            </TouchableOpacity>
                                        </>
                                    )}
                                    <TouchableOpacity onPress={() => setModalTab('delivery')} style={{ paddingBottom: 10, flex: 1, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: modalTab === 'delivery' ? COLORS.primary : 'transparent' }}>
                                        <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: modalTab === 'delivery' ? COLORS.primary : COLORS.text }}>Delivery</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => setModalTab('commodity')} style={{ paddingBottom: 10, flex: 1, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: modalTab === 'commodity' ? COLORS.primary : 'transparent' }}>
                                        <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: modalTab === 'commodity' ? COLORS.primary : COLORS.text }}>Commodities{newCommodities.length > 0 ? ` (+${newCommodities.length})` : ''}</Text>
                                    </TouchableOpacity>
                                </View>

                                <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1, marginBottom: 15 }}>

                                    {/* 1. CONTRACT DETAILS TAB */}
                                    {modalTab === 'contract' && !hasLoading && (
                                        <View style={{ gap: 10 }}>
                                            <View>
                                                <LabelWithIcon icon={<Feather name="layers" size={14} color={COLORS.primary} />} label="Your Entity" />
                                                <View pointerEvents="none" style={{ opacity: 0.72 }}>
                                                    <CustomInput
                                                        placeholder="Select..."
                                                        value={entities.find(e => String(e.id) === String(form.entity_id))?.entity_name || selectedContract?.entity_name || ''}
                                                        editable={false}
                                                        style={{ backgroundColor: COLORS.grayBackground }}
                                                        icon={<Feather name="lock" size={15} color={COLORS.label} />}
                                                    />
                                                </View>
                                            </View>

                                            <View>
                                                <LabelWithIcon icon={<Feather name="user-check" size={14} color={COLORS.info} />} label="Broker For" />
                                                <TouchableOpacity onPress={() => openDropdown('broker_for')}>
                                                    <View pointerEvents="none">
                                                        <CustomInput placeholder="Select..." value={form.broker_for || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                    </View>
                                                </TouchableOpacity>
                                            </View>

                                            <View>
                                                <LabelWithIcon icon={<Feather name="truck" size={14} color={COLORS.warning} />} label="Transportation By" />
                                                <TouchableOpacity onPress={() => openDropdown('transportation_by')}>
                                                    <View pointerEvents="none">
                                                        <CustomInput placeholder="Select..." value={form.transportation_by === 'truck' ? 'Truck' : ''} icon={<Feather name="chevron-down" size={18} />} />
                                                    </View>
                                                </TouchableOpacity>
                                            </View>

                                            <View>
                                                <LabelWithIcon icon={<Feather name="file" size={14} color={COLORS.success} />} label="Incoterm" />
                                                <TouchableOpacity onPress={() => openDropdown('incoterm')}>
                                                    <View pointerEvents="none">
                                                        <CustomInput placeholder="Select..." value={form.incoterm || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                    </View>
                                                </TouchableOpacity>
                                            </View>

                                            <RouteLocationFields
                                                originLabel="Origin"
                                                originPlaceholder="Enter Origin"
                                                originValue={form.origin || ''}
                                                hasOriginPin={Boolean(form.origin_latitude && form.origin_longitude)}
                                                originSuggestions={originSuggestions}
                                                onChangeOrigin={fetchOriginSuggestions}
                                                onSelectOriginSuggestion={(item) => {
                                                    setForm(prev => ({
                                                        ...prev,
                                                        origin: item.display_name,
                                                        origin_latitude: item.lat,
                                                        origin_longitude: item.lon,
                                                    }));
                                                    setOriginSuggestions([]);
                                                }}
                                                onOpenOriginMap={() => {
                                                    setOriginSuggestions([]);
                                                    setMapPickerField('origin');
                                                }}
                                                destinationLabel="Destination"
                                                destinationPlaceholder="Enter Destination"
                                                destinationValue={form.destination || ''}
                                                hasDestinationPin={Boolean(form.destination_latitude && form.destination_longitude)}
                                                destinationSuggestions={destinationSuggestions}
                                                onChangeDestination={fetchDestinationSuggestions}
                                                onSelectDestinationSuggestion={(item) => {
                                                    setForm(prev => ({
                                                        ...prev,
                                                        destination: item.display_name,
                                                        destination_latitude: item.lat,
                                                        destination_longitude: item.lon,
                                                    }));
                                                    setDestinationSuggestions([]);
                                                }}
                                                onOpenDestinationMap={() => {
                                                    setDestinationSuggestions([]);
                                                    setMapPickerField('destination');
                                                }}
                                            />

                                            <View>
                                                <LabelWithIcon icon={<Feather name="navigation" size={14} color={COLORS.warning} />} label="Delivery Basis" />
                                                <TouchableOpacity onPress={() => openDropdown('delivery_basis')}>
                                                    <View pointerEvents="none">
                                                        <CustomInput placeholder="Select..." value={form.delivery_basis || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                    </View>
                                                </TouchableOpacity>
                                            </View>

                                            <View>
                                                <LabelWithIcon icon={<Feather name="check-square" size={14} color={COLORS.success} />} label="Qty/Quality Final At" />
                                                <TouchableOpacity onPress={() => openDropdown('quantity_quality_final_at')}>
                                                    <View pointerEvents="none">
                                                        <CustomInput placeholder="Select..." value={form.quantity_quality_final_at || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                    </View>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    )}

                                    {/* 2. PARTIES TAB */}
                                    {modalTab === 'parties' && !hasLoading && (
                                        <View style={{ gap: 15 }}>
                                            {/* Seller Side */}
                                            <View style={{ borderWidth: 1, borderColor: '#e2e8f0', padding: 12, borderRadius: 10, gap: 10 }}>
                                                <Text style={{ ...FONTS.fontSm, color: '#0ab39c', fontWeight: '700' }}>Seller Side: {selectedContract?.seller_name}</Text>
                                                
                                                <View>
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 5 }}>Seller Representative</Text>
                                                    <TouchableOpacity onPress={() => openDropdown('seller_representative_id')}>
                                                        <View pointerEvents="none">
                                                            <CustomInput placeholder="Select..." value={sellerRepresentatives.find(r => r.id === form.seller_representative_id)?.name || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                        </View>
                                                    </TouchableOpacity>
                                                </View>

                                                <View>
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 5 }}>Seller Broker</Text>
                                                    <TouchableOpacity onPress={() => openDropdown('seller_broker_id')}>
                                                        <View pointerEvents="none">
                                                            <CustomInput placeholder="Select..." value={getBrokerDisplayName(form.seller_broker_id)} icon={<Feather name="chevron-down" size={18} />} />
                                                        </View>
                                                    </TouchableOpacity>
                                                </View>

                                                {form.seller_broker_id ? (
                                                    <View style={{ gap: 10, marginTop: 5 }}>
                                                        <View>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 5 }}>Seller Broker Representative</Text>
                                                            <TouchableOpacity onPress={() => openDropdown('seller_broker_representative_id')}>
                                                                <View pointerEvents="none">
                                                                    <CustomInput placeholder="Select..." value={sellerBrokerRepresentatives.find(r => r.id === form.seller_broker_representative_id)?.name || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                                </View>
                                                            </TouchableOpacity>
                                                        </View>
                                                        <View>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 5 }}>Seller Brokerage Amount</Text>
                                                            <CustomInput placeholder="Amount" value={String(form.seller_brokerage_amount || '')} onChangeText={(val) => setF('seller_brokerage_amount', val)} keyboardType="numeric" />
                                                        </View>
                                                        <View>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 5 }}>Seller Brokerage Unit</Text>
                                                            <TouchableOpacity onPress={() => openDropdown('seller_brokerage_amount_unit')}>
                                                                <View pointerEvents="none">
                                                                    <CustomInput placeholder="Select..." value={form.seller_brokerage_amount_unit === 'kg' ? 'Per KG' : form.seller_brokerage_amount_unit === 'quintal' ? 'Per Quintal' : form.seller_brokerage_amount_unit === 'ton' ? 'Per Ton' : form.seller_brokerage_amount_unit === 'percentage' ? 'Percentage (%)' : form.seller_brokerage_amount_unit === 'fixed' ? 'Fixed Amount' : ''} icon={<Feather name="chevron-down" size={18} />} />
                                                                </View>
                                                            </TouchableOpacity>
                                                        </View>
                                                    </View>
                                                ) : null}
                                            </View>

                                            {/* Buyer Side */}
                                            <View style={{ borderWidth: 1, borderColor: '#e2e8f0', padding: 12, borderRadius: 10, gap: 10 }}>
                                                <Text style={{ ...FONTS.fontSm, color: '#556ee6', fontWeight: '700' }}>Buyer Side: {selectedContract?.buyer_name}</Text>
                                                
                                                <View>
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 5 }}>Buyer Representative</Text>
                                                    <TouchableOpacity onPress={() => openDropdown('buyer_representative_id')}>
                                                        <View pointerEvents="none">
                                                            <CustomInput placeholder="Select..." value={buyerRepresentatives.find(r => r.id === form.buyer_representative_id)?.name || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                        </View>
                                                    </TouchableOpacity>
                                                </View>

                                                <View>
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 5 }}>Buyer Broker</Text>
                                                    <TouchableOpacity onPress={() => openDropdown('buyer_broker_id')}>
                                                        <View pointerEvents="none">
                                                            <CustomInput placeholder="Select..." value={getBrokerDisplayName(form.buyer_broker_id)} icon={<Feather name="chevron-down" size={18} />} />
                                                        </View>
                                                    </TouchableOpacity>
                                                </View>

                                                {form.buyer_broker_id ? (
                                                    <View style={{ gap: 10, marginTop: 5 }}>
                                                        <View>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 5 }}>Buyer Broker Representative</Text>
                                                            <TouchableOpacity onPress={() => openDropdown('buyer_broker_representative_id')}>
                                                                <View pointerEvents="none">
                                                                    <CustomInput placeholder="Select..." value={buyerBrokerRepresentatives.find(r => r.id === form.buyer_broker_representative_id)?.name || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                                </View>
                                                            </TouchableOpacity>
                                                        </View>
                                                        <View>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 5 }}>Buyer Brokerage Amount</Text>
                                                            <CustomInput placeholder="Amount" value={String(form.buyer_brokerage_amount || '')} onChangeText={(val) => setF('buyer_brokerage_amount', val)} keyboardType="numeric" />
                                                        </View>
                                                        <View>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 5 }}>Buyer Brokerage Unit</Text>
                                                            <TouchableOpacity onPress={() => openDropdown('buyer_brokerage_amount_unit')}>
                                                                <View pointerEvents="none">
                                                                    <CustomInput placeholder="Select..." value={form.buyer_brokerage_amount_unit === 'kg' ? 'Per KG' : form.buyer_brokerage_amount_unit === 'quintal' ? 'Per Quintal' : form.buyer_brokerage_amount_unit === 'ton' ? 'Per Ton' : form.buyer_brokerage_amount_unit === 'percentage' ? 'Percentage (%)' : form.buyer_brokerage_amount_unit === 'fixed' ? 'Fixed Amount' : ''} icon={<Feather name="chevron-down" size={18} />} />
                                                                </View>
                                                            </TouchableOpacity>
                                                        </View>
                                                    </View>
                                                ) : null}
                                            </View>
                                        </View>
                                    )}

                                    {/* 3. DELIVERY & PAYMENT TAB */}
                                    {modalTab === 'delivery' && (
                                        <View style={{ gap: 10 }}>
                                            <View>
                                                <LabelWithIcon icon={<Feather name="calendar" size={14} />} label="Delivery Period From *" />
                                                <TouchableOpacity onPress={() => openDatePicker('form_from')}>
                                                    <View pointerEvents="none">
                                                        <CustomInput placeholder="Select Date" value={form.delivery_period_from || ''} icon={<Feather name="calendar" size={18} />} />
                                                    </View>
                                                </TouchableOpacity>
                                            </View>

                                            <View>
                                                <LabelWithIcon icon={<Feather name="calendar" size={14} />} label="Delivery Period To *" />
                                                <TouchableOpacity onPress={() => openDatePicker('form_to')}>
                                                    <View pointerEvents="none">
                                                        <CustomInput placeholder="Select Date" value={form.delivery_period_to || ''} icon={<Feather name="calendar" size={18} />} />
                                                    </View>
                                                </TouchableOpacity>
                                            </View>

                                            {!hasLoading && (
                                                <>
                                                    <View>
                                                        <LabelWithIcon icon={<Feather name="credit-card" size={14} />} label="Payment Term" />
                                                        <TouchableOpacity onPress={() => openDropdown('payment_term')}>
                                                            <View pointerEvents="none">
                                                                <CustomInput placeholder="Select..." value={form.payment_term || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                            </View>
                                                        </TouchableOpacity>
                                                    </View>

                                                    <View>
                                                        <LabelWithIcon icon={<Feather name="edit-3" size={14} />} label="Other Terms" />
                                                        <TextInput
                                                            style={[GlobalStyleSheet.formControl, { height: 80, textAlignVertical: 'top', paddingTop: 10 }]}
                                                            placeholder="Enter details..."
                                                            placeholderTextColor={COLORS.label}
                                                            multiline={true}
                                                            value={form.others_terms || ''}
                                                            onChangeText={(val) => setF('others_terms', val)}
                                                        />
                                                    </View>
                                                </>
                                            )}
                                        </View>
                                    )}

                                    {/* 4. COMMODITIES TAB */}
                                    {modalTab === 'commodity' && (
                                        <View style={{ gap: 15 }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                                <Feather name="box" size={14} color={COLORS.title} />
                                                <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '700' }}>Existing Commodities</Text>
                                            </View>
                                            {existingCommodities.map((ec) => {
                                                const isRemoved = ec._action === 'remove';
                                                const isPriceLocked = hasLoading && ec._loadedQty > 0;
                                                const qtyFormatted = ec.quantity !== '' && ec.quantity !== null && ec.quantity !== undefined && !isNaN(parseFloat(ec.quantity))
                                                    ? parseFloat(ec.quantity).toFixed(2)
                                                    : ec.quantity;
                                                const priceFormatted = ec.price !== '' && ec.price !== null && ec.price !== undefined && !isNaN(parseFloat(ec.price))
                                                    ? parseFloat(ec.price).toFixed(2)
                                                    : ec.price;
                                                const originalSummary = qtyFormatted
                                                    ? `Original: ${qtyFormatted}${ec.quantity_unit ? ` ${ec.quantity_unit}` : ''}${priceFormatted ? ` @ ₹${priceFormatted}${ec.price_unit ? `/${ec.price_unit}` : ''}` : ''}`
                                                    : '';
                                                const subtitleText = [
                                                    ec.commodity_subcategory_name,
                                                    ec.commodity_variety_name,
                                                    originalSummary,
                                                ].filter(Boolean).join(' · ');

                                                return (
                                                    <View
                                                        key={ec.id}
                                                        style={[
                                                            styles.existingCommodityCard,
                                                            isRemoved && styles.existingCommodityCardRemoved,
                                                        ]}
                                                    >
                                                        {/* Header: Name + Loaded badge + Subtitle */}
                                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                                                            <View style={{ flex: 1 }}>
                                                                <Text style={{ ...FONTS.font, fontSize: 15, fontWeight: '700', color: isRemoved ? COLORS.danger : COLORS.title, textDecorationLine: isRemoved ? 'line-through' : 'none' }}>
                                                                    {ec.commodity_name}
                                                                </Text>
                                                                {subtitleText ? (
                                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginTop: 3, lineHeight: 16 }}>
                                                                        {subtitleText}
                                                                    </Text>
                                                                ) : null}
                                                            </View>
                                                            {ec._loadedQty > 0 ? (
                                                                <View style={{ backgroundColor: '#eef2ff', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                                                                    <Text style={{ ...FONTS.fontXs, color: '#4f46e5', fontWeight: '700', fontSize: 10 }}>
                                                                        Loaded: {ec._loadedQty} {ec.quantity_unit}
                                                                    </Text>
                                                                </View>
                                                            ) : null}
                                                        </View>

                                                        {!isRemoved ? (
                                                            <View style={{ gap: 10, marginTop: 12 }}>
                                                                {/* Row 1: New Qty + Unit */}
                                                                <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
                                                                    <View style={{ flex: 1.5 }}>
                                                                        <Text style={styles.existingFieldLabel}>NEW QTY:</Text>
                                                                        <TextInput
                                                                            style={styles.existingInput}
                                                                            placeholder="Qty"
                                                                            placeholderTextColor={COLORS.label}
                                                                            value={String(ec._newQty ?? '')}
                                                                            onChangeText={(val) => updateExistingQty(ec.id, val)}
                                                                            onBlur={() => clampExistingQty(ec.id)}
                                                                            keyboardType="numeric"
                                                                        />
                                                                    </View>
                                                                    <View style={styles.existingUnitReadonly}>
                                                                        <Text style={{ ...FONTS.fontSm, color: COLORS.text }} numberOfLines={1}>
                                                                            {ec.quantity_unit || '-'}
                                                                        </Text>
                                                                    </View>
                                                                </View>

                                                                {/* Row 2: New Price + Price Unit Dropdown */}
                                                                <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
                                                                    <View style={{ flex: 1.5 }}>
                                                                        <Text style={styles.existingFieldLabel}>NEW PRICE:</Text>
                                                                        <TextInput
                                                                            style={[styles.existingInput, isPriceLocked && styles.existingInputDisabled]}
                                                                            placeholder="Price"
                                                                            placeholderTextColor={COLORS.label}
                                                                            value={String(ec._newPrice ?? '')}
                                                                            onChangeText={(val) => updateExistingPrice(ec.id, val)}
                                                                            keyboardType="numeric"
                                                                            editable={!isPriceLocked}
                                                                        />
                                                                    </View>
                                                                    <TouchableOpacity
                                                                        disabled={isPriceLocked}
                                                                        onPress={() => { setSelectedExistingId(ec.id); openDropdown('existingPriceUnit'); }}
                                                                        style={[styles.existingUnitDropdown, isPriceLocked && styles.existingInputDisabled]}
                                                                    >
                                                                        <Text style={{ ...FONTS.fontSm, color: isPriceLocked ? COLORS.label : COLORS.title, flex: 1 }} numberOfLines={1}>
                                                                            {ec._newPriceUnit || 'Select'}
                                                                        </Text>
                                                                        <Feather name="chevron-down" size={15} color={COLORS.label} />
                                                                    </TouchableOpacity>
                                                                </View>

                                                                {/* Row 3: Tolerance % + Remove Button */}
                                                                <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
                                                                    <View style={{ flex: 1.5 }}>
                                                                        <Text style={styles.existingFieldLabel}>TOLERANCE %:</Text>
                                                                        <TextInput
                                                                            style={[styles.existingInput, isPriceLocked && styles.existingInputDisabled]}
                                                                            placeholder="0"
                                                                            placeholderTextColor={COLORS.label}
                                                                            value={String(ec._newTolerance ?? '')}
                                                                            onChangeText={(val) => updateExistingTolerance(ec.id, val)}
                                                                            keyboardType="numeric"
                                                                            editable={!isPriceLocked}
                                                                        />
                                                                    </View>
                                                                    {!hasLoading ? (
                                                                        <TouchableOpacity
                                                                            activeOpacity={0.75}
                                                                            onPress={() => toggleRemove(ec.id)}
                                                                            style={styles.removeCommodityBtn}
                                                                        >
                                                                            <Feather name="x" size={13} color={COLORS.danger} />
                                                                            <Text style={{ ...FONTS.fontXs, fontWeight: '600', color: COLORS.danger }}>Remove</Text>
                                                                        </TouchableOpacity>
                                                                    ) : (
                                                                        <View style={{ flex: 1 }} />
                                                                    )}
                                                                </View>
                                                            </View>
                                                        ) : !hasLoading ? (
                                                            <TouchableOpacity
                                                                activeOpacity={0.75}
                                                                onPress={() => toggleRemove(ec.id)}
                                                                style={[styles.undoRemoveCommodityBtn, { alignSelf: 'flex-end', marginTop: 10 }]}
                                                            >
                                                                <Feather name="rotate-ccw" size={13} color={COLORS.success} />
                                                                <Text style={{ ...FONTS.fontXs, fontWeight: '600', color: COLORS.success }}>Undo Remove</Text>
                                                            </TouchableOpacity>
                                                        ) : null}
                                                    </View>
                                                );
                                            })}

                                            {/* Add New Commodities */}
                                            <View style={{ borderTopWidth: 1, borderTopColor: COLORS.borderColor, paddingTop: 15, marginTop: 5, gap: 12 }}>
                                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '700' }}>New Commodities</Text>
                                                    <TouchableOpacity onPress={addNewCommodityRow} style={{ backgroundColor: COLORS.successLight, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                                        <Feather name="plus" size={14} color={COLORS.success} />
                                                        <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: COLORS.success }}>Add</Text>
                                                    </TouchableOpacity>
                                                </View>

                                                {newCommodities.map((nc) => (
                                                    <View key={nc._key} style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, padding: 12, gap: 10, backgroundColor: '#f8fafc' }}>
                                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                                            <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: COLORS.title }}>New Entry</Text>
                                                            <TouchableOpacity onPress={() => removeNewCommodityRow(nc._key)}>
                                                                <Feather name="trash-2" size={16} color={COLORS.danger} />
                                                            </TouchableOpacity>
                                                        </View>

                                                        {/* Commodity dropdown */}
                                                        <View>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 3 }}>CommodityCategory *</Text>
                                                            <TouchableOpacity onPress={() => { setSelectedNewCommodityKey(nc._key); openDropdown('newCommodity'); }}>
                                                                <View pointerEvents="none">
                                                                    <CustomInput placeholder="Select Commodity Category..." value={categories.find(c => c.id === nc.commodity_id)?.category_name || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                                </View>
                                                            </TouchableOpacity>
                                                        </View>

                                                        {/* Subcategory */}
                                                        {nc.commodity_id ? (
                                                            <View>
                                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 3 }}>Subcategory</Text>
                                                                <TouchableOpacity onPress={() => { setSelectedNewCommodityKey(nc._key); openDropdown('newSubcategory'); }}>
                                                                    <View pointerEvents="none">
                                                                        <CustomInput placeholder="Select Subcategory..." value={subcategories.find(s => s.id === nc.commodity_subcategory_id)?.subcategory_name || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                                    </View>
                                                                </TouchableOpacity>
                                                            </View>
                                                        ) : null}

                                                        {/* Variety */}
                                                        {nc.commodity_subcategory_id ? (
                                                            <View>
                                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 3 }}>Variety</Text>
                                                                <TouchableOpacity onPress={() => { setSelectedNewCommodityKey(nc._key); openDropdown('newVariety'); }}>
                                                                    <View pointerEvents="none">
                                                                        <CustomInput placeholder="Select Variety..." value={varieties.find(v => v.id === nc.commodity_variety_id)?.variety_name || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                                    </View>
                                                                </TouchableOpacity>
                                                            </View>
                                                        ) : null}

                                                        {/* Spec Schedule Type */}
                                                        <View>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 3 }}>Specification & Rebate Schedule</Text>
                                                            <TouchableOpacity onPress={() => { setSelectedNewCommodityKey(nc._key); openDropdown('newSpecRebate'); }}>
                                                                <View pointerEvents="none">
                                                                    <CustomInput placeholder="Select..." value={nc.specificationrebateschedule || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                                </View>
                                                            </TouchableOpacity>
                                                        </View>

                                                        {/* Select Quality Rebate List */}
                                                        {nc.specificationrebateschedule === 'QualityAndRebateScheduleList' ? (
                                                            <View>
                                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 3 }}>Quality & Rebate Schedule</Text>
                                                                <TouchableOpacity onPress={() => { setSelectedNewCommodityKey(nc._key); fetchFilteredSchedulesForRow(nc.commodity_id); openDropdown('newQualityRebateSchedule'); }}>
                                                                    <View pointerEvents="none">
                                                                        <CustomInput placeholder="Select schedule..." value={nc.quality_rebate_schedule_name || (filteredSchedules.find(s => String(s.id) === String(nc.quality_rebate_schedule_id)) || schedules.find(s => String(s.id) === String(nc.quality_rebate_schedule_id)))?.schedule_name || ''} icon={<Feather name="chevron-down" size={18} />} />
                                                                    </View>
                                                                </TouchableOpacity>
                                                            </View>
                                                        ) : null}

                                                        {/* Quantity */}
                                                        <View style={{ flexDirection: 'row', gap: 10 }}>
                                                            <View style={{ flex: 2 }}>
                                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 3 }}>Quantity</Text>
                                                                <CustomInput placeholder="Qty" value={String(nc.quantity || '')} onChangeText={(val) => updateNewCommodityField(nc._key, 'quantity', val)} keyboardType="numeric" />
                                                            </View>
                                                            <View style={{ flex: 1 }}>
                                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 3 }}>Unit</Text>
                                                                <TouchableOpacity onPress={() => { setSelectedNewCommodityKey(nc._key); openDropdown('newQuantityUnit'); }} style={{ height: 42, justifyContent: 'center', backgroundColor: COLORS.white, borderWidth: 1, borderColor: '#e9ecef', borderRadius: 8, paddingHorizontal: 10 }}>
                                                                    <Text style={{ ...FONTS.font, color: COLORS.title }}>{nc.quantity_unit || 'Select'}</Text>
                                                                </TouchableOpacity>
                                                            </View>
                                                        </View>

                                                        {/* Price */}
                                                        <View style={{ flexDirection: 'row', gap: 10 }}>
                                                            <View style={{ flex: 2 }}>
                                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 3 }}>Price</Text>
                                                                <CustomInput placeholder="Price" value={String(nc.price || '')} onChangeText={(val) => updateNewCommodityField(nc._key, 'price', val)} keyboardType="numeric" />
                                                            </View>
                                                            <View style={{ flex: 1 }}>
                                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 3 }}>Price Unit</Text>
                                                                <TouchableOpacity onPress={() => { setSelectedNewCommodityKey(nc._key); openDropdown('newPriceUnit'); }} style={{ height: 42, justifyContent: 'center', backgroundColor: COLORS.white, borderWidth: 1, borderColor: '#e9ecef', borderRadius: 8, paddingHorizontal: 10 }}>
                                                                    <Text style={{ ...FONTS.font, color: COLORS.title }}>{nc.price_unit || 'Select'}</Text>
                                                                </TouchableOpacity>
                                                            </View>
                                                        </View>

                                                        {/* Tolerance */}
                                                        <View>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label, marginBottom: 3 }}>Quantity Tolerance (%)</Text>
                                                            <CustomInput placeholder="Tolerance" value={String(nc.quantity_tolerance || '')} onChangeText={(val) => updateNewCommodityField(nc._key, 'quantity_tolerance', val)} keyboardType="numeric" />
                                                        </View>
                                                    </View>
                                                ))}
                                            </View>
                                        </View>
                                    )}

                                </ScrollView>

                                {/* Footer buttons */}
                                <View style={{ flexDirection: 'row', gap: 15, borderTopWidth: 1, borderTopColor: COLORS.borderColor, paddingTop: 12 }}>
                                    {/* Submit - Blue */}
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        style={{
                                            backgroundColor: COLORS.blueButton,
                                            borderRadius: 6,
                                            paddingVertical: 10,
                                            paddingHorizontal: 15,
                                            alignItems: 'center',
                                            flexDirection: 'row',
                                            gap: 8,
                                        }}
                                        onPress={handleUpdateContract}
                                        disabled={isAmending}
                                    >
                                        {isAmending ? <ActivityIndicator size="small" color={COLORS.white} /> : <Feather name="check" size={16} color={COLORS.white} />}
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.white }}>{isAmending ? "Submitting..." : "Submit Amendment"}</Text>
                                    </TouchableOpacity>

                                    {/* Cancel - Gray */}
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        style={{
                                            backgroundColor: COLORS.redBg,
                                            borderRadius: 6,
                                            paddingVertical: 10,
                                            paddingHorizontal: 15,
                                            alignItems: 'center',
                                            flexDirection: 'row',
                                            gap: 8,
                                        }}
                                        onPress={handleCloseAmendModal}
                                        disabled={isAmending}
                                    >
                                        <Feather name="x-circle" size={16} color={COLORS.danger} />
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.danger }}>Cancel</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                    </Animated.View>
                </View>
            </Modal>

            {/* Date Time Picker */}
            {showDatePicker && (
                <DateTimePicker
                    value={pickerDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                />
            )}

            {/* Map Location Picker Modal */}
            <LocationPickerModal
                visible={mapPickerField !== null}
                title={mapPickerField === 'destination' ? 'Select Destination Location' : 'Select Origin Location'}
                initialAddress={mapPickerField === 'destination' ? (form.destination || '') : (form.origin || '')}
                initialLatitude={mapPickerField === 'destination' ? form.destination_latitude : form.origin_latitude}
                initialLongitude={mapPickerField === 'destination' ? form.destination_longitude : form.origin_longitude}
                onClose={() => setMapPickerField(null)}
                onConfirm={handleConfirmMapLocation}
            />

            {/* Custom Premium Alert */}
            <CustomAlert
                visible={alertVisible}
                title={alertTitle}
                message={alertMessage}
                type={alertType}
                onConfirm={() => {
                    setAlertVisible(false);
                    if (alertConfirmHandler) {
                        alertConfirmHandler();
                    }
                }}
            />

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: SIZES.height * 0.7,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15
    },
    modalItem: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    suggestionsContainer: {
        backgroundColor: COLORS.white,
        borderColor: COLORS.borderColor,
        borderWidth: 1,
        borderRadius: 10,
        marginTop: 4,
        marginBottom: 8,
        elevation: 3,
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 11,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.grayHeader,
    },
    suggestionText: {
        ...FONTS.fontSm,
        color: COLORS.title,
        flex: 1,
    },
    existingCommodityCard: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderLeftWidth: 3.5,
        borderLeftColor: '#0ab39c',
        borderRadius: 10,
        padding: 12,
    },
    existingCommodityCardRemoved: {
        borderColor: '#fca5a5',
        borderLeftColor: COLORS.danger,
        backgroundColor: '#fffafa',
        opacity: 0.72,
    },
    existingFieldLabel: {
        ...FONTS.fontXs,
        fontSize: 10.5,
        fontWeight: '700',
        color: COLORS.label,
        letterSpacing: 0.3,
        marginBottom: 4,
    },
    existingInput: {
        height: 40,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 8,
        paddingHorizontal: 10,
        backgroundColor: COLORS.white,
        ...FONTS.fontSm,
        color: COLORS.title,
        paddingVertical: 0,
    },
    existingInputDisabled: {
        backgroundColor: '#f3f4f8',
        color: COLORS.label,
    },
    existingUnitReadonly: {
        flex: 1,
        height: 40,
        justifyContent: 'center',
        paddingHorizontal: 8,
        backgroundColor: '#f8fafc',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 8,
    },
    existingUnitDropdown: {
        flex: 1,
        height: 40,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 8,
        gap: 4,
    },
    removeCommodityBtn: {
        flex: 1,
        height: 40,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        borderWidth: 1,
        borderColor: '#fca5a5',
        backgroundColor: '#fff5f5',
        borderRadius: 8,
        paddingHorizontal: 12,
    },
    undoRemoveCommodityBtn: {
        height: 34,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        borderWidth: 1,
        borderColor: '#6ee7b7',
        backgroundColor: '#ecfdf5',
        borderRadius: 8,
        paddingHorizontal: 12,
    },
});

export default AmendContract;
