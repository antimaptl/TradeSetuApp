import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, LayoutAnimation, Platform, UIManager, FlatList, KeyboardAvoidingView, Modal, TouchableWithoutFeedback, ActivityIndicator, Animated, Easing, RefreshControl } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import ComingSoon from '../../components/ComingSoon';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import CustomInput from '../../components/Input/CustomInput';
import CustomButton from '../../components/CustomButton';
import { format, differenceInDays } from 'date-fns';
import DateTimePicker from '@react-native-community/datetimepicker';
import ImagePicker from 'react-native-image-crop-picker';
import CustomAlert from '../../components/Modal/CustomAlert';
import LocationPickerModal from '../../components/Modal/LocationPickerModal';
import ModernLoader from '../../components/ModernLoader';
import ContractWizardHeader from '../../components/Contract/ContractWizardHeader';
import ContractSummaryStep from '../../components/Contract/ContractSummaryStep';
import RouteLocationFields from '../../components/Contract/RouteLocationFields';

const DRAFT_STORAGE_KEY = '@tradesetu_contract_draft_v1';
const WIZARD_STEP_ORDER = [0, 2, 3, 4, 5, 6];
const REQUIRED_STEP_INDICES = [0, 2, 3, 4, 5];
const NEXT_STEP_LABELS = {
    0: 'Parties',
    2: 'Commodity',
    3: 'Delivery',
    4: 'Financials',
    5: 'Summary',
};

// Redux actions
import { getAllPartiesRequest } from '../../store/slices/party/allParty';
import { getAllEntitiesRequest } from '../../store/slices/entity/allEntity';
import { getAllEntitiesApi } from '../../services/api/entity/allEntity';
import { getAllPartiesApi } from '../../services/api/party/allParty';
import { filterQualityRebateSchedulesApi } from '../../services/api/QualityandRebate/allQualityandRebate';
import { getCategoriesRequest, getSubcategoriesRequest, getVarietiesRequest } from '../../store/slices/QualityandRebate/addQualityandRebate';
import { getAllSchedulesRequest } from '../../store/slices/QualityandRebate/allQualityandRebate';
import {
    getSellerRepresentativesRequest,
    getBuyerRepresentativesRequest,
    getSellerBrokerRepresentativesRequest,
    getBuyerBrokerRepresentativesRequest,
    createContractRequest,
    resetCreateContract,
    resetAllRepresentatives,
    resetSellerRepresentatives,
    resetBuyerRepresentatives,
    resetSellerBrokerRepresentatives,
    resetBuyerBrokerRepresentatives,
} from '../../store/slices/contract/createNewContract';

if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

// LabelWithIcon Component
const LabelWithIcon = ({ icon, label, required }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>
            {React.isValidElement(icon) ? React.cloneElement(icon, { color: COLORS.text }) : icon}
        </View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>
            {label}
            {required && <Text style={{ color: COLORS.red }}> *</Text>}
        </Text>
    </View>
);

// SubSectionHeader Component
const SubSectionHeader = ({ icon, title }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 15, marginBottom: 10 }}>
        <View style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            backgroundColor: COLORS.cyan,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 10
        }}>
            {icon}
        </View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontSize: 15, fontWeight: '600', marginRight: 10 }}>{title}</Text>
        <View style={{ flex: 1, height: 1, backgroundColor: COLORS.grayLight }} />
    </View>
);

// StepCard Component (minimal, airy single-step container)
const AccordionItem = ({ title, subtitle, expanded, children }) => {
    if (!expanded) return null;
    return (
        <View style={styles.stepCard}>
            <View style={styles.stepCardHeader}>
                <Text style={styles.stepCardTitle}>{title}</Text>
                {Boolean(subtitle) && (
                    <Text style={styles.stepCardSubtitle}>{subtitle}</Text>
                )}
            </View>
            <View style={styles.stepCardBody}>
                {children}
            </View>
        </View>
    );
};

// Bottom Sheet Dropdown Component
const BottomSheetDropdown = ({ value, options, onSelect, placeholder, label, required, disabled, style, title, icon, onOpen, loading }) => {
    const [modalVisible, setModalVisible] = useState(false);
    const [searchText, setSearchText] = useState('');

    const filteredOptions = useMemo(() => {
        if (!searchText) return options;
        return options.filter(opt => {
            const searchableText = typeof opt === 'object' ? opt.label : opt;
            return searchableText && searchableText.toLowerCase().includes(searchText.toLowerCase());
        });
    }, [options, searchText]);

    const handleSelect = (item) => {
        const selectedValue = item.value || item;
        onSelect(selectedValue);
        setModalVisible(false);
        setSearchText('');
    };

    const displayValue = useMemo(() => {
        if (!value) return '';
        if (!options || options.length === 0) return '';
        const option = options.find(opt => (opt.value === value || opt === value));
        if (!option) return '';
        return typeof option === 'object' ? (option.label || '') : option;
    }, [value, options]);

    return (
        <View style={[GlobalStyleSheet.inputGroup, { marginTop: 15 }, style]}>
            {label && (
                icon ? <LabelWithIcon icon={icon} label={label} required={required} />
                    : <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 8 }}>
                        {label}
                        {required && <Text style={{ color: COLORS.red }}> *</Text>}
                    </Text>
            )}
            <TouchableOpacity
                onPress={() => {
                    if (disabled) return;
                    if (onOpen) onOpen();
                    setModalVisible(true);
                }}
                disabled={disabled}
            >
                <View pointerEvents="none">
                    <CustomInput
                        placeholder={placeholder}
                        value={displayValue}
                        icon={<Feather name="chevron-down" size={20} color={disabled ? COLORS.textLight : COLORS.text} />}
                        iconPosition="right"
                        editable={false}
                        style={disabled && { backgroundColor: COLORS.grayBackground, opacity: 0.6 }}
                    />
                </View>
            </TouchableOpacity>

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContainer}>
                            <View style={styles.modalHeader}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>{title || label || placeholder}</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}>
                                    <Feather name="x" size={24} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>
                            {options.length > 5 && (
                                <View style={{ marginBottom: 10 }}>
                                    <CustomInput
                                        placeholder="Search..."
                                        value={searchText}
                                        onChangeText={setSearchText}
                                        icon={<Feather name="search" size={20} color={COLORS.text} />}
                                    />
                                </View>
                            )}
                            {loading ? (
                                <View style={{ padding: 20, alignItems: 'center' }}>
                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                </View>
                            ) : (
                                <FlatList
                                    data={filteredOptions}
                                    keyExtractor={(item, index) => index.toString()}
                                    renderItem={({ item }) => {
                                        const displayText = typeof item === 'object' ? item.label : item;
                                        return (
                                            <TouchableOpacity
                                                style={styles.modalItem}
                                                onPress={() => handleSelect(item)}
                                            >
                                                <Text style={{ ...FONTS.font, color: COLORS.title }}>{displayText}</Text>
                                            </TouchableOpacity>
                                        );
                                    }}
                                    contentContainerStyle={{ paddingBottom: 20 }}
                                    ListEmptyComponent={
                                        <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', padding: 20 }}>
                                            No options found
                                        </Text>
                                    }
                                />
                            )}
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
};

const CreateNewContract = () => {
    // return <ComingSoon featureName="Create Contract" />;

    const navigation = useNavigation();
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();

    // Get auth user from Redux
    const authUser = useSelector(state => state.auth.user) || {};
    const companyId = authUser.company_id;
    const currentUserId = authUser.id || authUser.uid;

    // Redux state
    const { parties, isLoading: partiesLoading } = useSelector(state => state.allParty);
    const { entities, isLoading: entitiesLoading } = useSelector(state => state.allEntity);
    const { categories, subcategories, varieties, isLoadingCategories: commodityLoading } = useSelector(state => state.addQualityandRebate);
    const { schedules, isLoading: schedulesLoading } = useSelector(state => state.allQualityandRebate);
    const {
        sellerRepresentatives,
        buyerRepresentatives,
        sellerBrokerRepresentatives,
        buyerBrokerRepresentatives,
        isFetchingSellerRep,
        isFetchingBuyerRep,
        isFetchingSellerBrokerRep,
        isFetchingBuyerBrokerRep,
        isCreating,
        createSuccess,
        createError,
        contract,
    } = useSelector(state => state.createNewContract);

    // Active Tab (1=Broker) - Hardcoded for Broker-only mode
    const [activeTab, setActiveTab] = useState('1');

    // CustomAlert States
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('info');
    const [alertConfirmHandler, setAlertConfirmHandler] = useState(null);
    const [alertCancelHandler, setAlertCancelHandler] = useState(null);
    const [alertConfirmText, setAlertConfirmText] = useState(undefined);
    const [alertCancelText, setAlertCancelText] = useState('Cancel');

    const showAlert = (title, message, type = 'info', onConfirm = null, options = {}) => {
        setAlertTitle(title);
        setAlertMessage(message);
        setAlertType(type);
        setAlertConfirmHandler(() => onConfirm);
        setAlertCancelHandler(() => options.onCancel || null);
        setAlertConfirmText(options.confirmText);
        setAlertCancelText(options.cancelText || 'Cancel');
        setAlertVisible(true);
    };

    // Active Wizard Step (0, 2, 3, 4, 5, 6=Summary)
    const [activeSection, setActiveSection] = useState(0);
    const [errorSections, setErrorSections] = useState({});
    const [isSavingDraft, setIsSavingDraft] = useState(false);
    const [hasSavedDraft, setHasSavedDraft] = useState(false);
    const [pullRefreshing, setPullRefreshing] = useState(false);
    const hasAutoRestoredDraftRef = useRef(false);
    const draftRestoreDoneRef = useRef(false);
    const autoSaveTimerRef = useRef(null);
    const latestDraftRef = useRef(null);
    const hasDraftContentRef = useRef(false);
    const suppressAutoSaveRef = useRef(false);
    const scrollViewRef = useRef(null);
    const stepFadeAnim = useRef(new Animated.Value(1)).current;
    const stepTranslateY = useRef(new Animated.Value(0)).current;

    const draftStorageKey = currentUserId ? `${DRAFT_STORAGE_KEY}_${currentUserId}` : DRAFT_STORAGE_KEY;

    // Form State - Section 1: Entity & Broker
    const [selectedEntity, setSelectedEntity] = useState('');
    const [brokerFor, setBrokerFor] = useState(''); // Buyer/Seller/Both

    // Form State - Section 2: Transportation
    const [transportationType, setTransportation] = useState('Truck');

    // Form State - Section 3: Parties
    const [seller, setSeller] = useState('');
    const [sellerRep, setSellerRep] = useState('');
    const [buyer, setBuyer] = useState('');
    const [buyerRep, setBuyerRep] = useState('');
    const [sellerBroker, setSellerBroker] = useState('');
    const [sellerBrokerRep, setSellerBrokerRep] = useState('');
    const [buyerBroker, setBuyerBroker] = useState('');
    const [buyerBrokerRep, setBuyerBrokerRep] = useState('');
    const [sellerBrokerageAmount, setSellerBrokerageAmount] = useState('');
    const [sellerBrokerageUnit, setSellerBrokerageUnit] = useState('quintal');
    const [buyerBrokerageAmount, setBuyerBrokerageAmount] = useState('');
    const [buyerBrokerageUnit, setBuyerBrokerageUnit] = useState('quintal');

    // Disabled States
    const [isSellerDisabled, setIsSellerDisabled] = useState(false);
    const [isSellerRepDisabled, setIsSellerRepDisabled] = useState(false);
    const [isBuyerDisabled, setIsBuyerDisabled] = useState(false);
    const [isBuyerRepDisabled, setIsBuyerRepDisabled] = useState(false);
    const [isSellerBrokerDisabled, setIsSellerBrokerDisabled] = useState(false);
    const [isSellerBrokerRepDisabled, setIsSellerBrokerRepDisabled] = useState(false);
    const [isBuyerBrokerDisabled, setIsBuyerBrokerDisabled] = useState(false);
    const [isBuyerBrokerRepDisabled, setIsBuyerBrokerRepDisabled] = useState(false);

    // Form State - Section 4: Commodity (Multiple Commodities)
    const [commodities, setCommodities] = useState([
        {
            id: 1,
            commodity: '',
            subcategory: '',
            variety: '',
            specificationRebate: '',
            qualityRebateScheduleId: '',
            specFilePath: '',
            quantity: '',
            quantityUnit: 'Metric Ton',
            quantityTolerance: '5',
            price: '',
            pricePer: 'Quintal',
            subcategoryOptions: [],
            varietyOptions: [],
            qualityScheduleOptions: [],
            isLoadingSchedules: false,
        }
    ]);

    // Form State - Section 5: Delivery
    const [incoterm, setIncoterm] = useState('');
    const [origin, setOrigin] = useState('');
    const [destination, setDestination] = useState('');
    const [originSuggestions, setOriginSuggestions] = useState([]);
    const [destinationSuggestions, setDestinationSuggestions] = useState([]);
    const [originLatitude, setOriginLatitude] = useState(null);
    const [originLongitude, setOriginLongitude] = useState(null);
    const [destinationLatitude, setDestinationLatitude] = useState(null);
    const [destinationLongitude, setDestinationLongitude] = useState(null);
    const [mapPickerField, setMapPickerField] = useState(null); // 'origin' | 'destination' | null

    const handleConfirmMapLocation = useCallback((location) => {
        if (mapPickerField === 'origin') {
            setOrigin(location.address);
            setOriginLatitude(location.latitude);
            setOriginLongitude(location.longitude);
            setOriginSuggestions([]);
        } else if (mapPickerField === 'destination') {
            setDestination(location.address);
            setDestinationLatitude(location.latitude);
            setDestinationLongitude(location.longitude);
            setDestinationSuggestions([]);
        }
        setMapPickerField(null);
    }, [mapPickerField]);

    const fetchOriginSuggestions = async (query) => {
        setOrigin(query);
        if (query.length < 3) {
            setOriginSuggestions([]);
            return;
        }
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`, {
                headers: { 'User-Agent': 'TradeSetuApp/1.0' }
            });
            const data = await response.json();
            setOriginSuggestions(data || []);
        } catch (error) {
            console.error('Error fetching origin suggestions:', error);
        }
    };

    const fetchDestinationSuggestions = async (query) => {
        setDestination(query);
        if (query.length < 3) {
            setDestinationSuggestions([]);
            return;
        }
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`, {
                headers: { 'User-Agent': 'TradeSetuApp/1.0' }
            });
            const data = await response.json();
            setDestinationSuggestions(data || []);
        } catch (error) {
            console.error('Error fetching destination suggestions:', error);
        }
    };
    const [deliveryFrom, setDeliveryFrom] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [deliveryTo, setDeliveryTo] = useState(format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));
    const [deliveryBasis, setDeliveryBasis] = useState('');
    const [finalQuantityQuality, setFinalQuantityQuality] = useState('');

    // Form State - Section 6: Payment & Terms
    const [paymentTerm, setPaymentTerm] = useState('');
    const [freeTime, setFreeTime] = useState('');
    const [freeTimePer, setFreeTimePer] = useState('');
    const [demurrage, setDemurrage] = useState('');
    const [demurragePer, setDemurragePer] = useState('');
    const [otherTerms, setOtherTerms] = useState('');

    // Date Picker State
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [activeDateField, setActiveDateField] = useState(null);
    const [dateValue, setDateValue] = useState(new Date());

    // Dropdown Options
    const [entityOptions, setEntityOptions] = useState([]);
    const [partyOptions, setPartyOptions] = useState([]);
    const [sellerOptions, setSellerOptions] = useState([]);
    const [buyerOptions, setBuyerOptions] = useState([]);
    const [sellerBrokerOptions, setSellerBrokerOptions] = useState([]);
    const [buyerBrokerOptions, setBuyerBrokerOptions] = useState([]);
    const [commodityOptions, setCommodityOptions] = useState([]);
    const [subcategoryOptions, setSubcategoryOptions] = useState([]);
    const [varietyOptions, setVarietyOptions] = useState([]);
    const [qualityScheduleOptions, setQualityScheduleOptions] = useState([]);
    const [sellerRepOptions, setSellerRepOptions] = useState([]);
    const [buyerRepOptions, setBuyerRepOptions] = useState([]);
    const [sellerBrokerRepOptions, setSellerBrokerRepOptions] = useState([]);
    const [buyerBrokerRepOptions, setBuyerBrokerRepOptions] = useState([]);

    // Static Options
    const transportationOptions = ['Truck', 'Railway'];
    const brokerForOptions = ['Buyer', 'Seller', 'Both'];
    const quantityUnitOptions = ['Kilo Gram', 'Quintal', 'Metric Ton', 'Litre'];
    const pricePerOptions = ['Kilo Gram', 'Quintal', 'Metric Ton', 'Litre'];
    const brokerageUnitOptions = [
        { value: 'kg', label: 'Per KG' },
        { value: 'quintal', label: 'Per Quintal' },
        { value: 'ton', label: 'Per Ton' },
        { value: 'percentage', label: 'Percentage (%)' },
        { value: 'fixed', label: 'Fixed Amount' }
    ];

    // Dynamic Incoterm options based on transportation mode
    const incotermOptions = transportationType === 'Truck'
        ? ['Ex-Work', 'FOR']
        : ['Ex-Work', 'FOR', 'FCA', 'CPT', 'CIP'];

    const deliveryBasisOptions = ['Loading', 'Unloading'];
    const finalQualityOptions = ['Origin', 'Destination'];
    const timeUnitOptions = ['Days', 'Hours'];
    const specificationOptions = [
        { value: 'As is where is basis', label: 'As is where is basis' },
        { value: 'QualityAndRebateScheduleList', label: 'Select from Quality & Rebate Schedule' },
        { value: 'manual', label: 'Upload Specification Document' }
    ];

    // Initial check loader state
    const [isInitialChecking, setIsInitialChecking] = useState(true);
    const [hasDispatchedInitialCheck, setHasDispatchedInitialCheck] = useState(false);
    const shouldRecheckOnFocusRef = useRef(false);
    const [isLoadingBrokerParties, setIsLoadingBrokerParties] = useState(false);
    const brokerPartiesRequestIdRef = useRef(0);
    const [traderParties, setTraderParties] = useState([]);
    const [traderPartyOptions, setTraderPartyOptions] = useState([]);
    const [isLoadingTraderParties, setIsLoadingTraderParties] = useState(false);
    const traderPartiesRequestIdRef = useRef(0);
    const scheduleRequestIdsRef = useRef({});
    const [tradingEntities, setTradingEntities] = useState([]);
    const [isLoadingTradingEntities, setIsLoadingTradingEntities] = useState(false);
    const tradingEntitiesRequestIdRef = useRef(0);

    const runInitialContractChecks = useCallback(() => {
        setIsInitialChecking(true);
        setShowPrerequisiteModal(false);
        dispatch(getAllPartiesRequest());
        dispatch(getAllEntitiesRequest());
        dispatch(getAllSchedulesRequest());
        dispatch(getCategoriesRequest());
        setHasDispatchedInitialCheck(true);
    }, [dispatch]);

    // Fetch initial data on mount
    useEffect(() => {
        runInitialContractChecks();
    }, [runInitialContractChecks]);

    // Re-check with loader when returning from Add Entity / Party / Commodity
    useFocusEffect(
        useCallback(() => {
            if (shouldRecheckOnFocusRef.current) {
                shouldRecheckOnFocusRef.current = false;
                runInitialContractChecks();
            }
        }, [runInitialContractChecks])
    );

    // Handle contract creation success/error
    useEffect(() => {
        if (createSuccess) {
            suppressAutoSaveRef.current = true;
            hasDraftContentRef.current = false;
            latestDraftRef.current = null;
            if (autoSaveTimerRef.current) {
                clearTimeout(autoSaveTimerRef.current);
                autoSaveTimerRef.current = null;
            }
            AsyncStorage.removeItem(draftStorageKey).catch(() => {});
            setHasSavedDraft(false);
            showAlert('Success', 'Contract created successfully', 'success', () => {
                dispatch(resetCreateContract());
                navigation.goBack();
            });
        }

        if (createError) {
            showAlert('Error', createError || 'Failed to create contract', 'error');
        }
    }, [createSuccess, createError, dispatch, navigation, draftStorageKey]);

    // Update entity options (filtered by company_id)
    useEffect(() => {
        if (entities && companyId) {
            const filtered = entities.filter(e => e.company_id === companyId);
            setEntityOptions(filtered.map(e => ({ value: e.id, label: e.entity_name })));
        }
    }, [entities, companyId]);

    // Update party options
    useEffect(() => {
        if (parties) {
            const mappedParties = parties.map(p => ({ value: p.entity_id, label: p.party_name }));
            setPartyOptions(mappedParties);

            // In Broker tab, seller/buyer/brokers should all use party options by default
            if (activeTab === '1') {
                setSellerOptions(mappedParties);
                setBuyerOptions(mappedParties);
            }
        }
    }, [parties, activeTab]);

    // Update commodity options
    useEffect(() => {
        if (Array.isArray(categories)) {
            const mapped = categories.map(c => ({ value: c.id, label: c.category_name }));
            setCommodityOptions(mapped);
        }
    }, [categories]);

    // Update quality schedule options (filtered by company_id)
    useEffect(() => {
        if (schedules && companyId) {
            const filtered = schedules.filter(s => s.company_id === companyId);
            setQualityScheduleOptions(filtered.map(s => ({ value: s.id, label: s.schedule_name })));
        }
    }, [schedules, companyId]);

    // Update subcategory options
    useEffect(() => {
        if (subcategories) {
            setSubcategoryOptions(subcategories.map(s => ({ value: s.id, label: s.subcategory_name })));
        }
    }, [subcategories]);

    // Update variety options
    useEffect(() => {
        if (varieties) {
            setVarietyOptions(varieties.map(v => ({ value: v.id, label: v.variety_name })));
        }
    }, [varieties]);

    // Update seller representative options
    useEffect(() => {
        if (sellerRepresentatives && activeTab === '2') {
            setSellerRepOptions(sellerRepresentatives.map(r => ({ value: r.id || r.uid, label: r.name || r.username })));

            // Auto-select current user if exists and in Seller tab
            const currentUserExists = sellerRepresentatives.find(r => (r.id || r.uid) === currentUserId);
            if (currentUserExists && !sellerRep) {
                setSellerRep(currentUserId);
                setIsSellerRepDisabled(true);
            }
        } else if (sellerRepresentatives) {
            setSellerRepOptions(sellerRepresentatives.map(r => ({ value: r.id || r.uid, label: r.name || r.username })));
        }
    }, [sellerRepresentatives, activeTab, currentUserId]);

    // Update buyer representative options
    useEffect(() => {
        if (buyerRepresentatives && activeTab === '3') {
            setBuyerRepOptions(buyerRepresentatives.map(r => ({ value: r.id || r.uid, label: r.name || r.username })));

            // Auto-select current user if exists and in Buyer tab
            const currentUserExists = buyerRepresentatives.find(r => (r.id || r.uid) === currentUserId);
            if (currentUserExists && !buyerRep) {
                setBuyerRep(currentUserId);
                setIsBuyerRepDisabled(true);
            }
        } else if (buyerRepresentatives) {
            setBuyerRepOptions(buyerRepresentatives.map(r => ({ value: r.id || r.uid, label: r.name || r.username })));
        }
    }, [buyerRepresentatives, activeTab, currentUserId]);

    // Update seller broker representative options
    useEffect(() => {
        if (sellerBrokerRepresentatives && activeTab === '1') {
            setSellerBrokerRepOptions(sellerBrokerRepresentatives.map(r => ({ value: r.id || r.uid, label: r.name || r.username })));

            // Auto-select current user if exists and in Broker tab
            const currentUserExists = sellerBrokerRepresentatives.find(r => (r.id || r.uid) === currentUserId);
            if (currentUserExists && !sellerBrokerRep) {
                setSellerBrokerRep(currentUserId);
                setIsSellerBrokerRepDisabled(true);
            }
        } else if (sellerBrokerRepresentatives) {
            setSellerBrokerRepOptions(sellerBrokerRepresentatives.map(r => ({ value: r.id || r.uid, label: r.name || r.username })));
        }
    }, [sellerBrokerRepresentatives, activeTab, currentUserId]);

    // Update buyer broker representative options
    useEffect(() => {
        if (buyerBrokerRepresentatives && activeTab === '1') {
            setBuyerBrokerRepOptions(buyerBrokerRepresentatives.map(r => ({ value: r.id || r.uid, label: r.name || r.username })));

            // Auto-select current user if exists and in Broker tab
            const currentUserExists = buyerBrokerRepresentatives.find(r => (r.id || r.uid) === currentUserId);
            if (currentUserExists && !buyerBrokerRep) {
                setBuyerBrokerRep(currentUserId);
                setIsBuyerBrokerRepDisabled(true);
            }
        } else if (buyerBrokerRepresentatives) {
            setBuyerBrokerRepOptions(buyerBrokerRepresentatives.map(r => ({ value: r.id || r.uid, label: r.name || r.username })));
        }
    }, [buyerBrokerRepresentatives, activeTab, currentUserId]);

    // Tab Switch Handler - Reset form and representatives
    const handleTabSwitch = (tab) => {
        setActiveTab(tab);
        setActiveSection(0);
        setErrorSections({});

        // Reset form fields
        setSelectedEntity('');
        setBrokerFor('');
        setTransportation('Truck'); // Reset to default Truck
        setSeller('');
        setSellerRep('');
        setBuyer('');
        setBuyerRep('');
        setSellerBroker('');
        setSellerBrokerRep('');
        setBuyerBroker('');
        setBuyerBrokerRep('');
        setSellerBrokerageAmount('');
        setSellerBrokerageUnit('quintal');
        setBuyerBrokerageAmount('');
        setBuyerBrokerageUnit('quintal');

        // Reset commodities to single empty commodity
        setCommodities([{
            id: 1,
            commodity: '',
            subcategory: '',
            variety: '',
            specificationRebate: '',
            qualityRebateScheduleId: '',
            specFilePath: '',
            quantity: '',
            quantityUnit: 'Metric Ton',
            quantityTolerance: '5',
            price: '',
            pricePer: 'Quintal',
            subcategoryOptions: [],
            varietyOptions: [],
            qualityScheduleOptions: [],
            isLoadingSchedules: false,
        }]);

        // Reset delivery dates to default
        setDeliveryFrom(format(new Date(), 'yyyy-MM-dd'));
        setDeliveryTo(format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));

        // Reset dropdown options
        setSellerOptions([]);
        setBuyerOptions([]);
        setSellerBrokerOptions([]);
        setBuyerBrokerOptions([]);

        // Reset disabled states
        setIsSellerDisabled(false);
        setIsSellerRepDisabled(false);
        setIsBuyerDisabled(false);
        setIsBuyerRepDisabled(false);
        setIsSellerBrokerDisabled(false);
        setIsSellerBrokerRepDisabled(false);
        setIsBuyerBrokerDisabled(false);
        setIsBuyerBrokerRepDisabled(false);

        // Clear all representatives from Redux
        dispatch(resetAllRepresentatives());
    };

    // Fetch active Broker entities on demand when Trading Entity dropdown opens
    const fetchTradingEntities = useCallback(async () => {
        const requestId = ++tradingEntitiesRequestIdRef.current;
        setIsLoadingTradingEntities(true);
        try {
            const params = { status: 'active', register_type: 'Broker' };
            console.log('[TRADING ENTITY API] Requesting Params:', JSON.stringify(params));
            const response = await getAllEntitiesApi(params);
            console.log('[TRADING ENTITY API RESPONSE] Status:', response?.status, 'URL:', response?.config?.url, 'Params:', JSON.stringify(response?.config?.params || {}));
            console.log('[TRADING ENTITY API DATA]', JSON.stringify(response?.data, null, 2));
            if (requestId !== tradingEntitiesRequestIdRef.current) return;

            const data = response?.data;
            let list = [];
            if (data) {
                if (data.data && Array.isArray(data.data.entities)) {
                    list = data.data.entities;
                } else if (Array.isArray(data.entities)) {
                    list = data.entities;
                } else if (Array.isArray(data.data)) {
                    list = data.data;
                } else if (Array.isArray(data)) {
                    list = data;
                }
            }

            const filtered = companyId ? list.filter(e => e.company_id === companyId) : list;
            setTradingEntities(filtered);
            setEntityOptions(filtered.map(e => ({ value: e.id, label: e.entity_name })));
        } catch (error) {
            if (requestId !== tradingEntitiesRequestIdRef.current) return;
            console.error('[TRADING ENTITY API ERROR]', error.response?.data || error.message);
            setTradingEntities([]);
            setEntityOptions([]);
        } finally {
            if (requestId === tradingEntitiesRequestIdRef.current) {
                setIsLoadingTradingEntities(false);
            }
        }
    }, [companyId]);

    // Extract party list from common API response shapes
    const extractPartiesList = useCallback((data) => {
        if (!data) return [];
        if (data.data && Array.isArray(data.data.parties)) return data.data.parties;
        if (Array.isArray(data.parties)) return data.parties;
        if (Array.isArray(data.data)) return data.data;
        if (Array.isArray(data)) return data;
        return [];
    }, []);

    // Fetch active Trader parties for Seller & Buyer dropdowns
    const fetchTraderParties = useCallback(async () => {
        const requestId = ++traderPartiesRequestIdRef.current;
        setIsLoadingTraderParties(true);
        try {
            const params = { status: 'active', register_type: 'Trader' };
            console.log('[TRADER PARTIES API] Requesting Params:', JSON.stringify(params));
            const response = await getAllPartiesApi(params);
            console.log('[TRADER PARTIES API RESPONSE] Status:', response?.status, 'URL:', response?.config?.url, 'Params:', JSON.stringify(response?.config?.params || {}));
            console.log('[TRADER PARTIES API DATA]', JSON.stringify(response?.data, null, 2));
            if (requestId !== traderPartiesRequestIdRef.current) return;

            const list = extractPartiesList(response?.data);
            setTraderParties(list);
            setTraderPartyOptions(list.map(p => ({ value: p.entity_id, label: p.party_name })));
        } catch (error) {
            if (requestId !== traderPartiesRequestIdRef.current) return;
            console.error('[TRADER PARTIES API ERROR]', error.response?.data || error.message);
            setTraderParties([]);
            setTraderPartyOptions([]);
        } finally {
            if (requestId === traderPartiesRequestIdRef.current) {
                setIsLoadingTraderParties(false);
            }
        }
    }, [extractPartiesList]);

    // Fetch active Broker parties for manual Seller/Buyer broker selection
    const fetchBrokerParties = useCallback(async (target, requestId) => {
        setIsLoadingBrokerParties(true);
        try {
            const params = { status: 'active', register_type: 'Broker' };
            console.log('[BROKER PARTIES API] Requesting for:', target, 'Params:', JSON.stringify(params));
            const response = await getAllPartiesApi(params);
            console.log('[BROKER PARTIES API RESPONSE] Status:', response?.status, 'URL:', response?.config?.url, 'Params:', JSON.stringify(response?.config?.params || {}));
            console.log('[BROKER PARTIES API DATA]', JSON.stringify(response?.data, null, 2));
            if (requestId !== brokerPartiesRequestIdRef.current) return;

            const brokerParties = extractPartiesList(response?.data);
            const mapped = brokerParties.map(p => ({ value: p.entity_id, label: p.party_name }));
            if (target === 'buyer') {
                setBuyerBrokerOptions(mapped);
            } else if (target === 'seller') {
                setSellerBrokerOptions(mapped);
            }
        } catch (error) {
            if (requestId !== brokerPartiesRequestIdRef.current) return;
            console.error('Get Broker Parties API Error:', error.response?.data || error.message);
            if (target === 'buyer') {
                setBuyerBrokerOptions([]);
            } else if (target === 'seller') {
                setSellerBrokerOptions([]);
            }
        } finally {
            if (requestId === brokerPartiesRequestIdRef.current) {
                setIsLoadingBrokerParties(false);
            }
        }
    }, [extractPartiesList]);

    // Apply Broker auto-fill logic for selected Trading Entity & Broker Role
    const applyBrokerSelection = useCallback((entityId, brokerRole) => {
        if (!entityId || activeTab !== '1' || !brokerRole) return;

        const selectedEntityObj = tradingEntities.find(e => e.id === entityId) || entities.find(e => e.id === entityId);
        if (!selectedEntityObj) return;

        const requestId = ++brokerPartiesRequestIdRef.current;
        const entityOption = [{ value: selectedEntityObj.id, label: selectedEntityObj.entity_name }];

        if (brokerRole === 'Both') {
            setIsLoadingBrokerParties(false);
            // Auto-populate both broker fields with entity
            setSellerBrokerOptions(entityOption);
            setBuyerBrokerOptions(entityOption);
            setSellerBroker(entityId);
            setBuyerBroker(entityId);
            setSellerBrokerRep('');
            setBuyerBrokerRep('');
            setIsSellerBrokerDisabled(true);
            setIsBuyerBrokerDisabled(true);
            setIsSellerBrokerRepDisabled(false);
            setIsBuyerBrokerRepDisabled(false);

            // Fetch both broker representatives from entity
            dispatch(getSellerBrokerRepresentativesRequest({ entityId }));
            dispatch(getBuyerBrokerRepresentativesRequest({ entityId }));
        } else if (brokerRole === 'Seller') {
            // Auto-populate seller broker with entity, buyer broker from active Broker parties API
            setSellerBrokerOptions(entityOption);
            setSellerBroker(entityId);
            setSellerBrokerRep('');
            setIsSellerBrokerDisabled(true);
            setIsSellerBrokerRepDisabled(false);
            dispatch(getSellerBrokerRepresentativesRequest({ entityId }));

            setBuyerBroker('');
            setBuyerBrokerRep('');
            setBuyerBrokerOptions([]);
            setIsBuyerBrokerDisabled(false);
            setIsBuyerBrokerRepDisabled(false);
            dispatch(resetBuyerBrokerRepresentatives());

            fetchBrokerParties('buyer', requestId);
        } else if (brokerRole === 'Buyer') {
            // Auto-populate buyer broker with entity, seller broker from active Broker parties API
            setBuyerBrokerOptions(entityOption);
            setBuyerBroker(entityId);
            setBuyerBrokerRep('');
            setIsBuyerBrokerDisabled(true);
            setIsBuyerBrokerRepDisabled(false);
            dispatch(getBuyerBrokerRepresentativesRequest({ entityId }));

            setSellerBroker('');
            setSellerBrokerRep('');
            setSellerBrokerOptions([]);
            setIsSellerBrokerDisabled(false);
            setIsSellerBrokerRepDisabled(false);
            dispatch(resetSellerBrokerRepresentatives());

            fetchBrokerParties('seller', requestId);
        }
    }, [activeTab, entities, tradingEntities, dispatch, fetchBrokerParties]);

    // Handle Entity Selection - Auto-populate based on tab
    const handleEntityChange = (entityId) => {
        setSelectedEntity(entityId);

        if (activeTab === '1' && brokerFor) {
            applyBrokerSelection(entityId, brokerFor);
        } else if (activeTab === '2') {
            // Seller Tab: Auto-populate seller with entity, buyer from party dropdown
            const selectedEntityObj = entities.find(e => e.id === entityId);
            if (selectedEntityObj) {
                // Set seller options to only the selected entity
                setSellerOptions([{ value: selectedEntityObj.id, label: selectedEntityObj.entity_name }]);
                setSeller(entityId);
                setIsSellerDisabled(true);

                // Set buyer options to all parties
                setBuyerOptions(partyOptions);

                // Fetch seller representatives
                dispatch(getSellerRepresentativesRequest({ entityId }));
            }
        } else if (activeTab === '3') {
            // Buyer Tab: Auto-populate buyer with entity, seller from party dropdown
            const selectedEntityObj = entities.find(e => e.id === entityId);
            if (selectedEntityObj) {
                // Set buyer options to only the selected entity
                setBuyerOptions([{ value: selectedEntityObj.id, label: selectedEntityObj.entity_name }]);
                setBuyer(entityId);
                setIsBuyerDisabled(true);

                // Set seller options to all parties
                setSellerOptions(partyOptions);

                // Fetch buyer representatives
                dispatch(getBuyerRepresentativesRequest({ entityId }));
            }
        }
    };

    // Handle Broker For Change - Auto-populate broker fields
    const handleBrokerForChange = (value) => {
        setBrokerFor(value);
        applyBrokerSelection(selectedEntity, value);
    };

    // Resolve selected seller's company_id from party/entity data
    const getSelectedSellerCompanyId = useCallback((sellerIdOverride) => {
        const activeSellerId = sellerIdOverride !== undefined ? sellerIdOverride : seller;
        if (!activeSellerId) return null;

        const partyObj =
            traderParties.find(p => String(p.entity_id) === String(activeSellerId)) ||
            (parties || []).find(p => String(p.entity_id) === String(activeSellerId));
        const entityObj =
            (entities || []).find(e => String(e.id) === String(activeSellerId)) ||
            tradingEntities.find(e => String(e.id) === String(activeSellerId));

        const sellerCompanyId =
            partyObj?.entity?.company_id ??
            partyObj?.company_id ??
            partyObj?.party_company_id ??
            entityObj?.company_id ??
            null;

        console.log('[SELLER COMPANY ID RESOLVED]', {
            sellerId: activeSellerId,
            sellerCompanyId,
            partyKeys: partyObj ? Object.keys(partyObj) : [],
            entityCompanyId: partyObj?.entity?.company_id,
            partyCompanyId: partyObj?.company_id,
        });

        return sellerCompanyId;
    }, [seller, traderParties, parties, entities, tradingEntities]);

    // Fetch filtered Quality Rebate Schedules for selected seller company_id & commodity_id
    const fetchFilteredSchedules = useCallback(async (commodityId, index) => {
        const sellerCompanyId = getSelectedSellerCompanyId();
        if (!sellerCompanyId || !commodityId) {
            console.warn('[QUALITY SCHEDULE FILTER] Missing required params:', { sellerCompanyId, commodityId });
            setCommodities(prev => prev.map((c, idx) => (
                idx === index ? { ...c, qualityScheduleOptions: [], isLoadingSchedules: false } : c
            )));
            return;
        }

        const nextRequestId = (scheduleRequestIdsRef.current[index] || 0) + 1;
        scheduleRequestIdsRef.current[index] = nextRequestId;

        setCommodities(prev => prev.map((c, idx) => (
            idx === index ? { ...c, isLoadingSchedules: true } : c
        )));

        try {
            const response = await filterQualityRebateSchedulesApi({
                company_id: sellerCompanyId,
                commodity_id: commodityId,
            });
            console.log('[QUALITY SCHEDULE FILTER RESPONSE] Status:', response?.status, 'URL:', response?.config?.url, 'Params:', JSON.stringify(response?.config?.params || {}));
            console.log('[QUALITY SCHEDULE FILTER DATA]', JSON.stringify(response?.data, null, 2));

            if (scheduleRequestIdsRef.current[index] !== nextRequestId) return;

            const data = response?.data;
            let list = [];
            if (data) {
                if (data.data && Array.isArray(data.data.schedules)) {
                    list = data.data.schedules;
                } else if (Array.isArray(data.schedules)) {
                    list = data.schedules;
                } else if (Array.isArray(data.data)) {
                    list = data.data;
                } else if (Array.isArray(data)) {
                    list = data;
                }
            }

            const mapped = list.map(s => ({
                value: s.id,
                label: s.schedule_name || s.name || `Schedule ${s.id}`,
            }));

            setCommodities(prev => prev.map((c, idx) => (
                idx === index ? { ...c, qualityScheduleOptions: mapped, isLoadingSchedules: false } : c
            )));
        } catch (error) {
            if (scheduleRequestIdsRef.current[index] !== nextRequestId) return;
            console.error('[QUALITY SCHEDULE FILTER ERROR]', error.response?.data || error.message);
            setCommodities(prev => prev.map((c, idx) => (
                idx === index ? { ...c, qualityScheduleOptions: [], isLoadingSchedules: false } : c
            )));
        }
    }, [getSelectedSellerCompanyId]);

    // Handle Seller Change - Fetch representatives & seller's commodities
    const handleSellerChange = (sellerId) => {
        setSeller(sellerId);
        setSellerRep('');
        dispatch(resetSellerRepresentatives());

        // Clear seller-dependent commodity selections & quality rebate schedules when seller changes
        Object.keys(scheduleRequestIdsRef.current).forEach(key => {
            scheduleRequestIdsRef.current[key] = (scheduleRequestIdsRef.current[key] || 0) + 1;
        });
        setCommodities(prev => prev.map(c => ({
            ...c,
            commodity: '',
            subcategory: '',
            variety: '',
            subcategoryOptions: [],
            varietyOptions: [],
            qualityRebateScheduleId: '',
            qualityScheduleOptions: [],
            isLoadingSchedules: false,
        })));

        if (sellerId) {
            dispatch(getSellerRepresentativesRequest({ entityId: sellerId }));
            const sellerCompanyId = getSelectedSellerCompanyId(sellerId);
            if (sellerCompanyId) {
                dispatch(getCategoriesRequest(sellerCompanyId));
            } else {
                setCommodityOptions([]);
            }
        } else {
            setCommodityOptions([]);
        }
    };

    // Handle Buyer Change - Fetch representatives
    const handleBuyerChange = (buyerId) => {
        setBuyer(buyerId);
        setBuyerRep('');
        dispatch(resetBuyerRepresentatives());

        if (buyerId) {
            dispatch(getBuyerRepresentativesRequest({ entityId: buyerId }));
        }
    };

    // Handle Seller Broker Change - Fetch representatives
    const handleSellerBrokerChange = (brokerId) => {
        setSellerBroker(brokerId);
        setSellerBrokerRep('');
        dispatch(resetSellerBrokerRepresentatives());

        if (brokerId) {
            dispatch(getSellerBrokerRepresentativesRequest({ entityId: brokerId }));
        }
    };

    // Handle Buyer Broker Change - Fetch representatives
    const handleBuyerBrokerChange = (brokerId) => {
        setBuyerBroker(brokerId);
        setBuyerBrokerRep('');
        dispatch(resetBuyerBrokerRepresentatives());

        if (brokerId) {
            dispatch(getBuyerBrokerRepresentativesRequest({ entityId: brokerId }));
        }
    };

    // Handle Commodity Change - Fetch subcategories (for multiple commodities)
    const handleCommodityChange = (categoryId, index) => {
        const shouldReloadSchedules = commodities[index]?.specificationRebate === 'QualityAndRebateScheduleList';
        const updatedCommodities = [...commodities];
        updatedCommodities[index].commodity = categoryId;
        updatedCommodities[index].subcategory = '';
        updatedCommodities[index].variety = '';
        updatedCommodities[index].qualityRebateScheduleId = '';
        updatedCommodities[index].subcategoryOptions = [];
        updatedCommodities[index].varietyOptions = [];
        updatedCommodities[index].qualityScheduleOptions = [];
        updatedCommodities[index].isLoadingSchedules = false;
        setCommodities(updatedCommodities);

        if (categoryId) {
            dispatch(getSubcategoriesRequest(categoryId));
            if (shouldReloadSchedules) {
                fetchFilteredSchedules(categoryId, index);
            }
        }
    };

    // Handle Subcategory Change - Fetch varieties (for multiple commodities)
    const handleSubcategoryChange = (subcategoryId, index) => {
        const updatedCommodities = [...commodities];
        updatedCommodities[index].subcategory = subcategoryId;
        updatedCommodities[index].variety = '';
        updatedCommodities[index].varietyOptions = [];
        setCommodities(updatedCommodities);

        if (subcategoryId) {
            dispatch(getVarietiesRequest(subcategoryId));
        }
    };

    // Update subcategory options for all commodities
    useEffect(() => {
        if (subcategories) {
            const options = subcategories.map(s => ({ value: s.id, label: s.subcategory_name }));
            setCommodities(prev => prev.map(c => ({ ...c, subcategoryOptions: options })));
        }
    }, [subcategories]);

    // Update variety options for all commodities
    useEffect(() => {
        if (varieties) {
            const options = varieties.map(v => ({ value: v.id, label: v.variety_name }));
            setCommodities(prev => prev.map(c => ({ ...c, varietyOptions: options })));
        }
    }, [varieties]);

    // Update commodity field
    const updateCommodityField = (index, field, value) => {
        const updatedCommodities = [...commodities];
        updatedCommodities[index][field] = value;
        setCommodities(updatedCommodities);
    };

    // Handle Specification Change - Reset conditional fields
    const handleSpecificationChange = (value, index) => {
        const selectedCommodityId = commodities[index]?.commodity;
        const updatedCommodities = [...commodities];
        updatedCommodities[index].specificationRebate = value;
        updatedCommodities[index].qualityRebateScheduleId = '';
        updatedCommodities[index].qualityScheduleOptions = [];
        updatedCommodities[index].isLoadingSchedules = false;
        updatedCommodities[index].specFilePath = '';
        setCommodities(updatedCommodities);

        if (value === 'QualityAndRebateScheduleList' && selectedCommodityId) {
            fetchFilteredSchedules(selectedCommodityId, index);
        }
    };

    // Add new commodity
    const addCommodity = () => {
        const newCommodity = {
            id: commodities.length + 1,
            commodity: '',
            subcategory: '',
            variety: '',
            specificationRebate: '',
            qualityRebateScheduleId: '',
            specFilePath: '',
            quantity: '',
            quantityUnit: 'Metric Ton',
            quantityTolerance: '5',
            price: '',
            pricePer: 'Quintal',
            subcategoryOptions: [],
            varietyOptions: [],
            qualityScheduleOptions: [],
            isLoadingSchedules: false,
        };
        setCommodities([...commodities, newCommodity]);
    };

    // Remove commodity
    const removeCommodity = (index) => {
        if (commodities.length > 1) {
            const updatedCommodities = commodities.filter((_, i) => i !== index);
            setCommodities(updatedCommodities);
        } else {
            showAlert('Error', 'At least one commodity is required', 'error');
        }
    };

    // Handle Transportation Change - Reset incoterm if invalid
    const handleTransportationChange = (value) => {
        setTransportation(value);

        // Reset incoterm if current value is not valid for new transportation mode
        if (value === 'Truck' && incoterm && !['Ex-Work', 'FOR'].includes(incoterm)) {
            setIncoterm('');
            setDeliveryBasis('');
            setFinalQuantityQuality('');
        }
    };

    // Handle Incoterm Change - Auto-fill Delivery Basis & Place for Final Qty & Quality
    const handleIncotermChange = (value) => {
        setIncoterm(value);
        if (value === 'Ex-Work') {
            setDeliveryBasis('Loading');
            setFinalQuantityQuality('Origin');
        } else if (value === 'FOR') {
            setDeliveryBasis('Unloading');
            setFinalQuantityQuality('Destination');
        } else if (!value) {
            setDeliveryBasis('');
            setFinalQuantityQuality('');
        }
    };

    // Date Picker Handlers
    const openDatePicker = (field) => {
        setActiveDateField(field);
        const currentDate = field === 'from' ? deliveryFrom : deliveryTo;
        setDateValue(currentDate ? new Date(currentDate) : new Date());
        setShowDatePicker(true);
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(false);
        if (selectedDate) {
            const formattedDate = format(selectedDate, 'yyyy-MM-dd');
            if (activeDateField === 'from') {
                setDeliveryFrom(formattedDate);
            } else {
                setDeliveryTo(formattedDate);
            }
        }
    };

    // Prerequisite Check
    const [showPrerequisiteModal, setShowPrerequisiteModal] = useState(false);
    const [missingItems, setMissingItems] = useState([]);

    useEffect(() => {
        if (!hasDispatchedInitialCheck) return;
        if (!entitiesLoading && !partiesLoading && !commodityLoading && !schedulesLoading) {
            const missing = [];

            // 1. Profile Check
            // if (!authUser.name) {
            //     missing.push({
            //         type: 'Profile',
            //         label: 'Profile Incomplete',
            //         desc: 'Please set your name in your profile before creating a contract. Your name is required for contract documentation.',
            //         btnLabel: 'Go to Profile',
            //         route: 'EditProfile'
            //     });
            // }

            // 2. Entity Check
            if (!entities || entities.length < 1) {
                missing.push({
                    type: 'Entity',
                    label: 'No Entities Found',
                    desc: 'Please create at least one entity before creating a contract.',
                    btnLabel: 'Go to Add Entity',
                    route: 'AddEntity'
                });
            }

            // 3. Party Check
            if (!parties || parties.length < 2) {
                missing.push({
                    type: 'Party',
                    label: 'Insufficient Parties',
                    desc: `You need at least 2 active parties to create a contract. Currently, you have ${parties ? parties.length : 0} active parties.`,
                    btnLabel: 'Go to Add Party',
                    route: 'AddParty'
                });
            }

            // 4. Commodity Check
            if (!categories || categories.length < 1) {
                missing.push({
                    type: 'Commodity',
                    label: 'No Commodities Found',
                    desc: 'Please create at least one commodity before creating a contract.',
                    btnLabel: 'Go to Add Commodity',
                    route: 'AddCommodity'
                });
            }

            console.log('[PREREQUISITE CHECK]', {
                entitiesCount: entities ? entities.length : 0,
                partiesCount: parties ? parties.length : 0,
                categoriesCount: categories ? categories.length : 0,
                missing: missing.map(m => m.type),
            });

            if (missing.length > 0) {
                setMissingItems(missing);
                setShowPrerequisiteModal(true);
            } else {
                setShowPrerequisiteModal(false);
            }
            setHasDispatchedInitialCheck(false);
            setIsInitialChecking(false);
        }
    }, [hasDispatchedInitialCheck, entities, parties, categories, authUser, entitiesLoading, partiesLoading, commodityLoading, schedulesLoading]);

    const navigateToPrereq = (route) => {
        shouldRecheckOnFocusRef.current = true;
        setShowPrerequisiteModal(false);
        navigation.navigate(route);
    };


    // Handle File Pick from Gallery
    const handleFilePick = async (index) => {
        try {
            const image = await ImagePicker.openPicker({
                mediaType: 'photo',
                cropping: false,
                includeBase64: false,
            });

            if (image && image.path) {
                console.log('File picked:', image.path);
                updateCommodityField(index, 'specFilePath', image.path);
            }
        } catch (error) {
            if (error.code !== 'E_PICKER_CANCELLED') {
                console.log('Error picking file:', error);
                showAlert('Error', 'Failed to pick file from gallery', 'error');
            }
        }
    };

    // Calculate days difference
    const daysDifference = useMemo(() => {
        if (deliveryFrom && deliveryTo) {
            const diff = differenceInDays(new Date(deliveryTo), new Date(deliveryFrom));
            return diff >= 0 ? diff : 0;
        }
        return '';
    }, [deliveryFrom, deliveryTo]);

    // Exclude already-selected Buyer from Seller dropdown and vice versa
    const availableSellerOptions = useMemo(() => {
        const base = activeTab === '1' ? traderPartyOptions : sellerOptions;
        if (!buyer) return base;
        return base.filter(opt => String(opt.value) !== String(buyer));
    }, [activeTab, traderPartyOptions, sellerOptions, buyer]);

    const availableBuyerOptions = useMemo(() => {
        const base = activeTab === '1' ? traderPartyOptions : buyerOptions;
        if (!seller) return base;
        return base.filter(opt => String(opt.value) !== String(seller));
    }, [activeTab, traderPartyOptions, buyerOptions, seller]);

    // Validation Logic
    const validateSection = (index) => {
        switch (index) {
            case 0: // Entity & Broker
                if (activeTab === '1') {
                    return !!selectedEntity && !!brokerFor;
                }
                return !!selectedEntity;

            case 1: // Transportation
                return !!transportationType;

            case 2: // Parties
                const baseValid = !!seller && !!sellerRep && !!buyer && !!buyerRep;
                if (activeTab === '1') {
                    return baseValid && !!sellerBroker && !!sellerBrokerRep && !!buyerBroker && !!buyerBrokerRep;
                }
                return baseValid;

            case 3: // Commodity (validate all commodities)
                return commodities.every(comm => {
                    let valid = !!comm.commodity && !!comm.subcategory && !!comm.variety && !!comm.specificationRebate &&
                        !!comm.quantity && !!comm.quantityUnit && !!comm.quantityTolerance && !!comm.price && !!comm.pricePer;

                    // Check conditional fields
                    if (comm.specificationRebate === 'QualityAndRebateScheduleList') {
                        valid = valid && !!comm.qualityRebateScheduleId;
                    } else if (comm.specificationRebate === 'manual') {
                        valid = valid && !!comm.specFilePath;
                    }
                    return valid;
                });

            case 4: // Delivery
                const deliveryValid = !!incoterm && !!origin && !!destination &&
                    !!deliveryFrom && !!deliveryTo && !!deliveryBasis && !!finalQuantityQuality;

                // Date validation
                if (deliveryFrom && deliveryTo) {
                    return deliveryValid && new Date(deliveryTo) >= new Date(deliveryFrom);
                }
                return deliveryValid;

            case 5: // Payment & Terms
                return !!paymentTerm;

            default:
                return true;
        }
    };

    const isSectionCompleted = (index) => validateSection(index);
    const isSectionError = (index) => !!errorSections[index];

    // Smooth step navigation (freely jump to any step without blocking)
    const goToStep = useCallback((targetIndex) => {
        setActiveSection(targetIndex);
        if (scrollViewRef.current) {
            scrollViewRef.current.scrollTo({ y: 0, animated: true });
        }
        stepFadeAnim.setValue(0.35);
        stepTranslateY.setValue(10);
        Animated.parallel([
            Animated.timing(stepFadeAnim, {
                toValue: 1,
                duration: 240,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.timing(stepTranslateY, {
                toValue: 0,
                duration: 240,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
        ]).start();
    }, [stepFadeAnim, stepTranslateY]);

    // Toggle Section (kept compatible)
    const toggleSection = (index) => {
        goToStep(index);
    };

    // Reset only the specified step's fields
    const handleResetStep = useCallback((stepIndex) => {
        setErrorSections(prev => ({ ...prev, [stepIndex]: false }));
        if (stepIndex === 0) {
            setSelectedEntity('');
            setBrokerFor('');
            setSellerBroker('');
            setSellerBrokerRep('');
            setBuyerBroker('');
            setBuyerBrokerRep('');
            setSellerBrokerOptions([]);
            setBuyerBrokerOptions([]);
            setIsSellerBrokerDisabled(false);
            setIsSellerBrokerRepDisabled(false);
            setIsBuyerBrokerDisabled(false);
            setIsBuyerBrokerRepDisabled(false);
            dispatch(resetSellerBrokerRepresentatives());
            dispatch(resetBuyerBrokerRepresentatives());
        } else if (stepIndex === 2) {
            setSeller('');
            setSellerRep('');
            setBuyer('');
            setBuyerRep('');
            setSellerBroker('');
            setSellerBrokerRep('');
            setBuyerBroker('');
            setBuyerBrokerRep('');
            setSellerBrokerageAmount('');
            setSellerBrokerageUnit('');
            setBuyerBrokerageAmount('');
            setBuyerBrokerageUnit('');
            setIsSellerDisabled(false);
            setIsSellerRepDisabled(false);
            setIsBuyerDisabled(false);
            setIsBuyerRepDisabled(false);
            setIsSellerBrokerDisabled(false);
            setIsSellerBrokerRepDisabled(false);
            setIsBuyerBrokerDisabled(false);
            setIsBuyerBrokerRepDisabled(false);
            dispatch(resetAllRepresentatives());
        } else if (stepIndex === 3) {
            setCommodities([{
                id: 1,
                commodity: '',
                subcategory: '',
                variety: '',
                specificationRebate: '',
                qualityRebateScheduleId: '',
                specFilePath: '',
                quantity: '',
                quantityUnit: '',
                quantityTolerance: '',
                price: '',
                pricePer: '',
                subcategoryOptions: [],
                varietyOptions: [],
                qualityScheduleOptions: [],
                isLoadingSchedules: false,
            }]);
        } else if (stepIndex === 4) {
            setIncoterm('');
            setOrigin('');
            setDestination('');
            setOriginSuggestions([]);
            setDestinationSuggestions([]);
            setOriginLatitude(null);
            setOriginLongitude(null);
            setDestinationLatitude(null);
            setDestinationLongitude(null);
            setDeliveryFrom(format(new Date(), 'yyyy-MM-dd'));
            setDeliveryTo(format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));
            setDeliveryBasis('');
            setFinalQuantityQuality('');
        } else if (stepIndex === 5) {
            setPaymentTerm('');
            setFreeTime('');
            setFreeTimePer('');
            setDemurrage('');
            setDemurragePer('');
            setOtherTerms('');
        }
    }, [dispatch]);

    // Helper to reset all form fields locally without touching master APIs
    const clearAllFormFields = useCallback(() => {
        setErrorSections({});
        setSelectedEntity('');
        setBrokerFor('');
        setTransportation('Truck');
        setSeller('');
        setSellerRep('');
        setBuyer('');
        setBuyerRep('');
        setSellerBroker('');
        setSellerBrokerRep('');
        setBuyerBroker('');
        setBuyerBrokerRep('');
        setSellerBrokerageAmount('');
        setSellerBrokerageUnit('quintal');
        setBuyerBrokerageAmount('');
        setBuyerBrokerageUnit('quintal');
        setIsSellerDisabled(false);
        setIsSellerRepDisabled(false);
        setIsBuyerDisabled(false);
        setIsBuyerRepDisabled(false);
        setIsSellerBrokerDisabled(false);
        setIsSellerBrokerRepDisabled(false);
        setIsBuyerBrokerDisabled(false);
        setIsBuyerBrokerRepDisabled(false);
        setSellerBrokerOptions([]);
        setBuyerBrokerOptions([]);
        setCommodities([{
            id: 1,
            commodity: '',
            subcategory: '',
            variety: '',
            specificationRebate: '',
            qualityRebateScheduleId: '',
            specFilePath: '',
            quantity: '',
            quantityUnit: 'Metric Ton',
            quantityTolerance: '5',
            price: '',
            pricePer: 'Quintal',
            subcategoryOptions: [],
            varietyOptions: [],
            qualityScheduleOptions: [],
            isLoadingSchedules: false,
        }]);
        setIncoterm('');
        setOrigin('');
        setDestination('');
        setOriginSuggestions([]);
        setDestinationSuggestions([]);
        setOriginLatitude(null);
        setOriginLongitude(null);
        setDestinationLatitude(null);
        setDestinationLongitude(null);
        setDeliveryFrom(format(new Date(), 'yyyy-MM-dd'));
        setDeliveryTo(format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));
        setDeliveryBasis('');
        setFinalQuantityQuality('');
        setPaymentTerm('');
        setFreeTime('');
        setFreeTimePer('');
        setDemurrage('');
        setDemurragePer('');
        setOtherTerms('');
        dispatch(resetAllRepresentatives());
        goToStep(0);
    }, [dispatch, goToStep]);

    // Apply saved draft fields cleanly into state
    const applyDraftData = useCallback((d) => {
        if (!d || typeof d !== 'object') return;
        if (d.selectedEntity !== undefined) setSelectedEntity(d.selectedEntity);
        if (d.brokerFor !== undefined) setBrokerFor(d.brokerFor);
        if (d.transportationType !== undefined) setTransportation(d.transportationType);
        if (d.seller !== undefined) setSeller(d.seller);
        if (d.sellerRep !== undefined) setSellerRep(d.sellerRep);
        if (d.buyer !== undefined) setBuyer(d.buyer);
        if (d.buyerRep !== undefined) setBuyerRep(d.buyerRep);
        if (d.sellerBroker !== undefined) setSellerBroker(d.sellerBroker);
        if (d.sellerBrokerRep !== undefined) setSellerBrokerRep(d.sellerBrokerRep);
        if (d.buyerBroker !== undefined) setBuyerBroker(d.buyerBroker);
        if (d.buyerBrokerRep !== undefined) setBuyerBrokerRep(d.buyerBrokerRep);
        if (d.sellerBrokerageAmount !== undefined) setSellerBrokerageAmount(d.sellerBrokerageAmount);
        if (d.sellerBrokerageUnit !== undefined) setSellerBrokerageUnit(d.sellerBrokerageUnit);
        if (d.buyerBrokerageAmount !== undefined) setBuyerBrokerageAmount(d.buyerBrokerageAmount);
        if (d.buyerBrokerageUnit !== undefined) setBuyerBrokerageUnit(d.buyerBrokerageUnit);
        if (Array.isArray(d.commodities) && d.commodities.length > 0) setCommodities(d.commodities);
        if (d.incoterm !== undefined) setIncoterm(d.incoterm);
        if (d.origin !== undefined) setOrigin(d.origin);
        if (d.destination !== undefined) setDestination(d.destination);
        if (d.originLatitude !== undefined) setOriginLatitude(d.originLatitude);
        if (d.originLongitude !== undefined) setOriginLongitude(d.originLongitude);
        if (d.destinationLatitude !== undefined) setDestinationLatitude(d.destinationLatitude);
        if (d.destinationLongitude !== undefined) setDestinationLongitude(d.destinationLongitude);
        if (d.deliveryFrom !== undefined) setDeliveryFrom(d.deliveryFrom);
        if (d.deliveryTo !== undefined) setDeliveryTo(d.deliveryTo);
        if (d.deliveryBasis !== undefined) setDeliveryBasis(d.deliveryBasis);
        if (d.finalQuantityQuality !== undefined) setFinalQuantityQuality(d.finalQuantityQuality);
        if (d.paymentTerm !== undefined) setPaymentTerm(d.paymentTerm);
        if (d.freeTime !== undefined) setFreeTime(d.freeTime);
        if (d.freeTimePer !== undefined) setFreeTimePer(d.freeTimePer);
        if (d.demurrage !== undefined) setDemurrage(d.demurrage);
        if (d.demurragePer !== undefined) setDemurragePer(d.demurragePer);
        if (d.otherTerms !== undefined) setOtherTerms(d.otherTerms);
        if (d.activeSection !== undefined && WIZARD_STEP_ORDER.includes(d.activeSection)) {
            goToStep(d.activeSection);
        }
        if (d.selectedEntity) {
            fetchTradingEntities();
        }
        if (d.seller || d.buyer) {
            fetchTraderParties();
        }
        if (d.seller) {
            dispatch(getSellerRepresentativesRequest({ entityId: d.seller }));
        }
        if (d.buyer) {
            dispatch(getBuyerRepresentativesRequest({ entityId: d.buyer }));
        }
        if (d.sellerBroker) {
            dispatch(getSellerBrokerRepresentativesRequest({ entityId: d.sellerBroker }));
        }
        if (d.buyerBroker) {
            dispatch(getBuyerBrokerRepresentativesRequest({ entityId: d.buyerBroker }));
        }
    }, [goToStep, fetchTradingEntities, fetchTraderParties, dispatch]);

    // Helper to detect whether the user has actually entered any contract data
    const checkHasDraftContent = useCallback((d) => {
        if (!d || typeof d !== 'object') return false;
        const textFields = [
            d.selectedEntity, d.brokerFor, d.seller, d.sellerRep, d.buyer, d.buyerRep,
            d.sellerBroker, d.sellerBrokerRep, d.buyerBroker, d.buyerBrokerRep,
            d.sellerBrokerageAmount, d.buyerBrokerageAmount,
            d.incoterm, d.origin, d.destination, d.deliveryBasis, d.finalQuantityQuality,
            d.paymentTerm, d.freeTime, d.demurrage, d.otherTerms,
        ];
        if (textFields.some((val) => val !== '' && val !== null && val !== undefined)) {
            return true;
        }
        if (Array.isArray(d.commodities)) {
            if (d.commodities.length > 1) return true;
            return d.commodities.some((c) => (
                c && Boolean(
                    c.commodity || c.subcategory || c.variety ||
                    c.specificationRebate || c.qualityRebateScheduleId ||
                    c.specFilePath || c.quantity || c.price
                )
            ));
        }
        return false;
    }, []);

    // Build current draft snapshot
    const buildDraftPayload = useCallback(() => ({
        savedAt: new Date().toISOString(),
        activeSection,
        selectedEntity,
        brokerFor,
        transportationType,
        seller,
        sellerRep,
        buyer,
        buyerRep,
        sellerBroker,
        sellerBrokerRep,
        buyerBroker,
        buyerBrokerRep,
        sellerBrokerageAmount,
        sellerBrokerageUnit,
        buyerBrokerageAmount,
        buyerBrokerageUnit,
        commodities,
        incoterm,
        origin,
        destination,
        originLatitude,
        originLongitude,
        destinationLatitude,
        destinationLongitude,
        deliveryFrom,
        deliveryTo,
        deliveryBasis,
        finalQuantityQuality,
        paymentTerm,
        freeTime,
        freeTimePer,
        demurrage,
        demurragePer,
        otherTerms,
    }), [
        activeSection, selectedEntity, brokerFor, transportationType,
        seller, sellerRep, buyer, buyerRep, sellerBroker, sellerBrokerRep,
        buyerBroker, buyerBrokerRep, sellerBrokerageAmount, sellerBrokerageUnit,
        buyerBrokerageAmount, buyerBrokerageUnit, commodities, incoterm,
        origin, destination, originLatitude, originLongitude,
        destinationLatitude, destinationLongitude, deliveryFrom, deliveryTo,
        deliveryBasis, finalQuantityQuality, paymentTerm, freeTime,
        freeTimePer, demurrage, demurragePer, otherTerms,
    ]);

    // Auto-restore saved draft for this user until manually cleared or logged out
    useEffect(() => {
        if (hasAutoRestoredDraftRef.current) return;
        hasAutoRestoredDraftRef.current = true;

        AsyncStorage.getItem(draftStorageKey)
            .then((raw) => {
                if (!raw) return;
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    setHasSavedDraft(true);
                    applyDraftData(parsed);
                }
            })
            .catch((err) => {
                console.warn('[DRAFT AUTO-RESTORE ERROR]', err?.message);
            })
            .finally(() => {
                // Allow auto-save only after initial restore check completes
                setTimeout(() => {
                    draftRestoreDoneRef.current = true;
                }, 0);
            });
    }, [draftStorageKey, applyDraftData]);

    // Auto-save draft whenever user fills/edits any field so Back / Refresh never loses data
    useEffect(() => {
        const payload = buildDraftPayload();
        const hasContent = checkHasDraftContent(payload);
        latestDraftRef.current = payload;
        hasDraftContentRef.current = hasContent;

        if (!draftRestoreDoneRef.current) return;
        if (suppressAutoSaveRef.current) {
            if (hasContent) {
                suppressAutoSaveRef.current = false;
            } else {
                return;
            }
        }
        if (!hasContent) return;

        if (autoSaveTimerRef.current) {
            clearTimeout(autoSaveTimerRef.current);
        }
        autoSaveTimerRef.current = setTimeout(() => {
            AsyncStorage.setItem(draftStorageKey, JSON.stringify(payload))
                .then(() => {
                    setHasSavedDraft(true);
                })
                .catch((err) => {
                    console.warn('[DRAFT AUTO-SAVE ERROR]', err?.message);
                });
        }, 400);

        return () => {
            if (autoSaveTimerRef.current) {
                clearTimeout(autoSaveTimerRef.current);
            }
        };
    }, [buildDraftPayload, checkHasDraftContent, draftStorageKey]);

    // Flush any pending draft immediately when navigating away (Back / tab switch)
    useFocusEffect(
        useCallback(() => {
            return () => {
                if (autoSaveTimerRef.current) {
                    clearTimeout(autoSaveTimerRef.current);
                    autoSaveTimerRef.current = null;
                }
                if (
                    draftRestoreDoneRef.current &&
                    !suppressAutoSaveRef.current &&
                    hasDraftContentRef.current &&
                    latestDraftRef.current
                ) {
                    AsyncStorage.setItem(draftStorageKey, JSON.stringify(latestDraftRef.current)).catch(() => {});
                }
            };
        }, [draftStorageKey])
    );

    // Pull-to-refresh: ALWAYS keep/save entered data and refresh master lists
    const handlePullToRefresh = useCallback(async () => {
        setPullRefreshing(true);
        try {
            const payload = buildDraftPayload();
            if (checkHasDraftContent(payload)) {
                await AsyncStorage.setItem(draftStorageKey, JSON.stringify(payload));
                setHasSavedDraft(true);
            } else {
                const rawDraft = await AsyncStorage.getItem(draftStorageKey);
                if (rawDraft) {
                    const parsed = JSON.parse(rawDraft);
                    setHasSavedDraft(true);
                    applyDraftData(parsed);
                }
            }
            dispatch(getAllPartiesRequest());
            dispatch(getAllEntitiesRequest());
            dispatch(getAllSchedulesRequest());
            dispatch(getCategoriesRequest());
        } catch (err) {
            console.warn('[PULL REFRESH ERROR]', err?.message);
        } finally {
            setTimeout(() => setPullRefreshing(false), 600);
        }
    }, [buildDraftPayload, checkHasDraftContent, draftStorageKey, applyDraftData, dispatch]);

    // Manually unfill / clear saved draft and all fields
    const executeClearDraftAndForm = useCallback(async () => {
        suppressAutoSaveRef.current = true;
        hasDraftContentRef.current = false;
        latestDraftRef.current = null;
        if (autoSaveTimerRef.current) {
            clearTimeout(autoSaveTimerRef.current);
            autoSaveTimerRef.current = null;
        }
        try {
            await AsyncStorage.removeItem(draftStorageKey);
        } catch (err) {
            console.warn('[DRAFT CLEAR ERROR]', err?.message);
        }
        setHasSavedDraft(false);
        clearAllFormFields();
    }, [draftStorageKey, clearAllFormFields]);

    const handlePromptClearDraft = useCallback(() => {
        showAlert(
            hasSavedDraft ? 'Remove Saved Draft?' : 'Clear Form?',
            hasSavedDraft
                ? 'Are you sure you want to unsave and remove all entered contract data?'
                : 'This will clear all entered fields.',
            'confirm',
            executeClearDraftAndForm,
            { confirmText: 'Yes, Clear', cancelText: 'Keep Saved' },
        );
    }, [hasSavedDraft, executeClearDraftAndForm]);

    // Save current contract progress locally as a draft (persists until logout or manual clear)
    const handleSaveDraft = useCallback(async () => {
        setIsSavingDraft(true);
        try {
            const draftPayload = buildDraftPayload();
            suppressAutoSaveRef.current = false;
            await AsyncStorage.setItem(draftStorageKey, JSON.stringify(draftPayload));
            setHasSavedDraft(true);
            showAlert('Draft Saved', 'Saved locally until you clear it or log out.', 'success');
        } catch (err) {
            console.error('[DRAFT SAVE ERROR]', err?.message);
            showAlert('Error', 'Failed to save draft. Please try again.', 'error');
        } finally {
            setIsSavingDraft(false);
        }
    }, [buildDraftPayload, draftStorageKey]);

    // Bookmark icon toggle:
    // - Saved (filled) -> ask confirmation before unsaving & clearing all fields
    // - Unsaved (outlined) -> save draft immediately
    const handleBookmarkPress = useCallback(() => {
        if (hasSavedDraft) {
            handlePromptClearDraft();
        } else {
            handleSaveDraft();
        }
    }, [hasSavedDraft, handlePromptClearDraft, handleSaveDraft]);

    // Handle Next
    const handleNext = () => {
        const currentIndex = activeSection !== null ? activeSection : 0;

        if (currentIndex === 6) {
            handleSubmit();
            return;
        }

        const isValid = validateSection(currentIndex);

        if (isValid) {
            setErrorSections(prev => ({ ...prev, [currentIndex]: false }));
            const orderPos = WIZARD_STEP_ORDER.indexOf(currentIndex);
            const nextIndex = orderPos >= 0 && orderPos < WIZARD_STEP_ORDER.length - 1
                ? WIZARD_STEP_ORDER[orderPos + 1]
                : 6;
            goToStep(nextIndex);
        } else {
            setErrorSections(prev => ({ ...prev, [currentIndex]: true }));
            showAlert('Validation Error', 'Please complete all required fields before proceeding', 'warning');
        }
    };

    // Handle Back
    const handleBack = () => {
        const orderPos = WIZARD_STEP_ORDER.indexOf(activeSection);
        if (orderPos > 0) {
            goToStep(WIZARD_STEP_ORDER[orderPos - 1]);
        }
    };

    // Helper to resolve dropdown labels for the live Summary step
    const getOptionLabel = (options, val) => {
        if (!val) return '';
        const match = (options || []).find(opt => String(opt.value) === String(val) || opt === val);
        if (!match) return '';
        return typeof match === 'object' ? (match.label || '') : String(match);
    };

    const completedStepCount = REQUIRED_STEP_INDICES.filter(idx => validateSection(idx)).length;

    const wizardSteps = [
        { index: 0, stepNumber: 1, label: 'Entity', subtitle: 'Your company', completed: isSectionCompleted(0), error: isSectionError(0) },
        { index: 2, stepNumber: 2, label: 'Parties', subtitle: 'Seller & Buyer', completed: isSectionCompleted(2), error: isSectionError(2) },
        { index: 3, stepNumber: 3, label: 'Commodity', subtitle: 'Items & price', completed: isSectionCompleted(3), error: isSectionError(3) },
        { index: 4, stepNumber: 4, label: 'Delivery', subtitle: 'Route & dates', completed: isSectionCompleted(4), error: isSectionError(4) },
        { index: 5, stepNumber: 5, label: 'Financials', subtitle: 'Payment terms', completed: isSectionCompleted(5), error: isSectionError(5) },
        { index: 6, stepNumber: 6, label: 'Summary', subtitle: 'Review & submit', completed: completedStepCount === REQUIRED_STEP_INDICES.length, error: false, isSummary: true },
    ];

    const summarySections = [
        {
            key: 'entity',
            stepIndex: 0,
            title: 'Entity & Role',
            icon: 'layers',
            completed: isSectionCompleted(0),
            rows: [
                { label: 'Trading Entity', value: getOptionLabel(entityOptions, selectedEntity) || getOptionLabel(tradingEntities.map(e => ({ value: e.id, label: e.entity_name })), selectedEntity) },
                { label: 'Broker For', value: brokerFor },
            ],
        },
        {
            key: 'parties',
            stepIndex: 2,
            title: 'Parties & Brokers',
            icon: 'users',
            completed: isSectionCompleted(2),
            rows: [
                { label: 'Seller', value: getOptionLabel(traderPartyOptions.length ? traderPartyOptions : partyOptions, seller) },
                { label: "Seller's Rep", value: getOptionLabel(sellerRepOptions, sellerRep) },
                { label: 'Buyer', value: getOptionLabel(traderPartyOptions.length ? traderPartyOptions : partyOptions, buyer) },
                { label: "Buyer's Rep", value: getOptionLabel(buyerRepOptions, buyerRep) },
                { label: "Seller's Broker", value: getOptionLabel(sellerBrokerOptions, sellerBroker) },
                { label: 'Buyer Broker', value: getOptionLabel(buyerBrokerOptions, buyerBroker) },
                ...(sellerBrokerageAmount ? [{ label: 'Seller Brokerage', value: `${sellerBrokerageAmount} ${sellerBrokerageUnit || ''}`.trim() }] : []),
                ...(buyerBrokerageAmount ? [{ label: 'Buyer Brokerage', value: `${buyerBrokerageAmount} ${buyerBrokerageUnit || ''}`.trim() }] : []),
            ],
        },
        {
            key: 'commodity',
            stepIndex: 3,
            title: `Commodity (${commodities.length})`,
            icon: 'box',
            completed: isSectionCompleted(3),
            rows: commodities.flatMap((comm, idx) => ([
                { label: `Item ${idx + 1}`, value: getOptionLabel(commodityOptions, comm.commodity) },
                { label: 'Subcategory', value: getOptionLabel(comm.subcategoryOptions, comm.subcategory) },
                { label: 'Variety', value: getOptionLabel(comm.varietyOptions, comm.variety) },
                { label: 'Quantity', value: comm.quantity ? `${comm.quantity} ${comm.quantityUnit || ''}`.trim() : '' },
                { label: 'Price', value: comm.price ? `₹${comm.price} / ${comm.pricePer || '-'}` : '' },
                { label: 'Spec / Rebate', value: comm.specificationRebate === 'QualityAndRebateScheduleList' ? getOptionLabel(comm.qualityScheduleOptions, comm.qualityRebateScheduleId) || 'Quality Schedule' : comm.specificationRebate },
            ])),
        },
        {
            key: 'delivery',
            stepIndex: 4,
            title: 'Delivery Details',
            icon: 'map-pin',
            completed: isSectionCompleted(4),
            rows: [
                { label: 'Incoterm', value: incoterm },
                { label: 'Origin', value: origin },
                { label: 'Destination', value: destination },
                { label: 'Delivery Period', value: deliveryFrom && deliveryTo ? `${deliveryFrom} → ${deliveryTo}` : '' },
                { label: 'Delivery Basis', value: deliveryBasis },
                { label: 'Final Qty & Quality', value: finalQuantityQuality },
            ],
        },
        {
            key: 'financials',
            stepIndex: 5,
            title: 'Payment & Terms',
            icon: 'credit-card',
            completed: isSectionCompleted(5),
            rows: [
                { label: 'Payment Term', value: paymentTerm },
                ...(otherTerms ? [{ label: 'Other Terms', value: otherTerms }] : []),
            ],
        },
    ];

    // Handle Submit
    const handleSubmit = () => {
        // Validate all sections
        for (let i = 0; i <= 5; i++) {
            if (!validateSection(i)) {
                showAlert('Validation Error', `Please complete all required fields in section ${i + 1}`, 'warning');
                return;
            }
        }

        // Prepare contract data
        const contractData = {
            entity_id: selectedEntity,
            broker_for: brokerFor || null,
            transportation_by: transportationType,

            // Seller details
            seller_id: seller,
            seller_representative_id: sellerRep,
            seller_broker_id: sellerBroker || null,
            seller_broker_representative_id: sellerBrokerRep || null,
            seller_brokerage_amount: sellerBrokerageAmount ? parseFloat(sellerBrokerageAmount) : null,
            seller_brokerage_amount_unit: sellerBrokerageUnit || null,

            // Buyer details
            buyer_id: buyer,
            buyer_representative_id: buyerRep,
            buyer_broker_id: buyerBroker || null,
            buyer_broker_representative_id: buyerBrokerRep || null,
            buyer_brokerage_amount: buyerBrokerageAmount ? parseFloat(buyerBrokerageAmount) : null,
            buyer_brokerage_amount_unit: buyerBrokerageUnit || null,

            // Delivery
            incoterm,
            origin,
            destination,
            origin_latitude: originLatitude ? parseFloat(originLatitude) : null,
            origin_longitude: originLongitude ? parseFloat(originLongitude) : null,
            destination_latitude: destinationLatitude ? parseFloat(destinationLatitude) : null,
            destination_longitude: destinationLongitude ? parseFloat(destinationLongitude) : null,
            delivery_period_from: deliveryFrom,
            delivery_period_to: deliveryTo,
            delivery_basis: deliveryBasis,
            quantity_quality_final_at: finalQuantityQuality,

            // Payment & Terms
            payment_term: paymentTerm,
            free_time: freeTime ? parseFloat(freeTime) : null,
            free_time_unit: freeTimePer || null,
            demurrage: demurrage ? parseFloat(demurrage) : null,
            demurrage_unit: demurragePer || null,
            others_terms: otherTerms || null,

            // Commodity details array (multiple commodities)
            commodityDetails: commodities.map(comm => ({
                commodity_id: comm.commodity,
                commodity_subcategory_id: comm.subcategory,
                commodity_variety_id: comm.variety,
                quality_rebate_schedule_type: comm.specificationRebate,
                quality_rebate_schedule_id: comm.specificationRebate === 'QualityAndRebateScheduleList' ? comm.qualityRebateScheduleId : null,
                file_path: comm.specificationRebate === 'manual' ? comm.specFilePath : null,
                price: parseFloat(comm.price),
                price_unit: comm.pricePer,
                quantity: parseFloat(comm.quantity),
                quantity_unit: comm.quantityUnit,
                quantity_tolerance: comm.quantityTolerance,
            })),
        };

        console.log('Submitting contract:', contractData);
        dispatch(createContractRequest(contractData));
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FAFAFA' }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Create Contract'}
                rightActions={
                    !isInitialChecking && (
                        <View style={styles.headerActions}>
                            <TouchableOpacity
                                activeOpacity={0.75}
                                onPress={handleBookmarkPress}
                                disabled={isSavingDraft}
                                accessibilityLabel={hasSavedDraft ? 'Unsave and clear draft' : 'Save as draft'}
                                style={[
                                    styles.headerIconBtn,
                                    hasSavedDraft && styles.headerIconBtnActive,
                                ]}
                            >
                                {isSavingDraft ? (
                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                ) : (
                                    <FontAwesome
                                        name={hasSavedDraft ? 'bookmark' : 'bookmark-o'}
                                        size={16}
                                        color={hasSavedDraft ? COLORS.primary : COLORS.title}
                                    />
                                )}
                            </TouchableOpacity>
                        </View>
                    )
                }
            />
            {isInitialChecking ? (
                <ModernLoader
                    title="Checking Contract Setup..."
                    subtitle="Verifying your entities, parties & commodities"
                    iconName="briefcase"
                    checks={[
                        { label: 'Entities', done: hasDispatchedInitialCheck && !entitiesLoading },
                        { label: 'Parties', done: hasDispatchedInitialCheck && !partiesLoading },
                        { label: 'Commodities', done: hasDispatchedInitialCheck && !commodityLoading },
                    ]}
                />
            ) : (
                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                    {/* Minimal Horizontal Stepper */}
                    {activeTab && (
                        <ContractWizardHeader
                            steps={wizardSteps}
                            activeStepIndex={activeSection}
                            onStepPress={goToStep}
                        />
                    )}

                    <ScrollView
                        ref={scrollViewRef}
                        contentContainerStyle={{ paddingBottom: 100 + insets.bottom, paddingHorizontal: 15, paddingTop: 14 }}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl
                                refreshing={pullRefreshing}
                                onRefresh={handlePullToRefresh}
                                colors={[COLORS.primary]}
                                tintColor={COLORS.primary}
                            />
                        }
                    >

                        {/* Animated Active Step Content */}
                        {activeTab && (
                            <Animated.View
                                style={{
                                    opacity: stepFadeAnim,
                                    transform: [{ translateY: stepTranslateY }],
                                }}
                            >
                                {/* Section 1: Entity & Broker Selection */}
                                <AccordionItem
                                    title="Select Entity & Role"
                                    subtitle="Choose your trading entity and broker role"
                                    index={0}
                                    stepNumber={1}
                                    expanded={activeSection === 0}
                                    completed={isSectionCompleted(0)}
                                    error={isSectionError(0)}
                                    onToggle={toggleSection}
                                    onResetStep={() => handleResetStep(0)}
                                >
                                    <BottomSheetDropdown
                                        icon={<Feather name="layers" size={18} color={COLORS.primary} />}
                                        label="Trading Entity"
                                        required={true}
                                        placeholder="Select entity..."
                                        value={selectedEntity}
                                        options={entityOptions}
                                        onSelect={handleEntityChange}
                                        onOpen={fetchTradingEntities}
                                        loading={isLoadingTradingEntities}
                                    />

                                    <BottomSheetDropdown
                                        icon={<Feather name="users" size={18} color={COLORS.info} />}
                                        label="You are Broker for"
                                        required={activeTab === '1'}
                                        placeholder="Select..."
                                        value={brokerFor}
                                        options={brokerForOptions}
                                        onSelect={handleBrokerForChange}
                                    />
                                </AccordionItem>

                                {/* Section 2: Transportation */}
                                {/*
                            <AccordionItem
                                title="Transportation Mode"
                                index={1}
                                expanded={activeSection === 1}
                                completed={isSectionCompleted(1)}
                                error={isSectionError(1)}
                                onToggle={toggleSection}
                            >
                                <BottomSheetDropdown
                                    icon={<Feather name="truck" size={18} color={COLORS.info} />}
                                    label="Transportation By"
                                    required={true}
                                    placeholder="Select transportation..."
                                    value={transportationType}
                                    options={transportationOptions}
                                    onSelect={handleTransportationChange}
                                />
                            </AccordionItem>
                            */}

                                {/* Section 3: Parties Details */}
                                <AccordionItem
                                    title="Parties Details"
                                    subtitle="Select seller, buyer, brokers & representatives"
                                    index={2}
                                    stepNumber={2}
                                    expanded={activeSection === 2}
                                    completed={isSectionCompleted(2)}
                                    error={isSectionError(2)}
                                    onToggle={toggleSection}
                                    onResetStep={() => handleResetStep(2)}
                                >
                                    <SubSectionHeader icon={<Feather name="users" size={16} color={COLORS.white} />} title="Seller & Buyer" />
                                    <BottomSheetDropdown
                                        icon={<Feather name="user" size={18} color={COLORS.primary} />}
                                        label="Seller"
                                        required={true}
                                        placeholder="Select seller..."
                                        value={seller}
                                        options={availableSellerOptions}
                                        onSelect={handleSellerChange}
                                        disabled={isSellerDisabled}
                                        onOpen={activeTab === '1' ? fetchTraderParties : undefined}
                                        loading={activeTab === '1' ? isLoadingTraderParties : false}
                                    />

                                    {isFetchingSellerRep ? (
                                        <View style={{ marginTop: 15, alignItems: 'center' }}>
                                            <ActivityIndicator size="small" color={COLORS.primary} />
                                        </View>
                                    ) : (
                                        <BottomSheetDropdown
                                            icon={<Feather name="user-check" size={18} color={COLORS.primary} />}
                                            label="Seller's Representative"
                                            required={true}
                                            placeholder="Select representative..."
                                            value={sellerRep}
                                            options={sellerRepOptions}
                                            onSelect={setSellerRep}
                                            disabled={isSellerRepDisabled}
                                        />
                                    )}

                                    <BottomSheetDropdown
                                        icon={<Feather name="user" size={18} color={COLORS.success} />}
                                        label="Buyer"
                                        required={true}
                                        placeholder="Select buyer..."
                                        value={buyer}
                                        options={availableBuyerOptions}
                                        onSelect={handleBuyerChange}
                                        disabled={isBuyerDisabled}
                                        onOpen={activeTab === '1' ? fetchTraderParties : undefined}
                                        loading={activeTab === '1' ? isLoadingTraderParties : false}
                                    />

                                    {isFetchingBuyerRep ? (
                                        <View style={{ marginTop: 15, alignItems: 'center' }}>
                                            <ActivityIndicator size="small" color={COLORS.primary} />
                                        </View>
                                    ) : (
                                        <BottomSheetDropdown
                                            icon={<Feather name="user-check" size={18} color={COLORS.success} />}
                                            label="Buyer's Representative"
                                            required={true}
                                            placeholder="Select representative..."
                                            value={buyerRep}
                                            options={buyerRepOptions}
                                            onSelect={setBuyerRep}
                                            disabled={isBuyerRepDisabled}
                                        />
                                    )}

                                    {activeTab === '1' && (
                                        <>
                                            <SubSectionHeader icon={<Feather name="briefcase" size={16} color={COLORS.white} />} title="Broker Details" />
                                            {isLoadingBrokerParties && brokerFor === 'Buyer' ? (
                                                <View style={{ marginTop: 15, alignItems: 'center' }}>
                                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                                </View>
                                            ) : (
                                                <BottomSheetDropdown
                                                    icon={<Feather name="briefcase" size={18} color={COLORS.warning} />}
                                                    label="Seller's Broker"
                                                    required={true}
                                                    placeholder="Select broker..."
                                                    value={sellerBroker}
                                                    options={sellerBrokerOptions}
                                                    onSelect={handleSellerBrokerChange}
                                                    disabled={isSellerBrokerDisabled}
                                                />
                                            )}

                                            {isFetchingSellerBrokerRep ? (
                                                <View style={{ marginTop: 15, alignItems: 'center' }}>
                                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                                </View>
                                            ) : (
                                                <BottomSheetDropdown
                                                    icon={<Feather name="user-check" size={18} color={COLORS.warning} />}
                                                    label="Seller's Broker Representative"
                                                    required={true}
                                                    placeholder="Select representative..."
                                                    value={sellerBrokerRep}
                                                    options={sellerBrokerRepOptions}
                                                    onSelect={setSellerBrokerRep}
                                                    disabled={isSellerBrokerRepDisabled}
                                                />
                                            )}

                                            {isLoadingBrokerParties && brokerFor === 'Seller' ? (
                                                <View style={{ marginTop: 15, alignItems: 'center' }}>
                                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                                </View>
                                            ) : (
                                                <BottomSheetDropdown
                                                    icon={<Feather name="briefcase" size={18} color={COLORS.secondary} />}
                                                    label="Buyer Broker"
                                                    required={true}
                                                    placeholder="Select broker..."
                                                    value={buyerBroker}
                                                    options={buyerBrokerOptions}
                                                    onSelect={handleBuyerBrokerChange}
                                                    disabled={isBuyerBrokerDisabled}
                                                />
                                            )}

                                            {isFetchingBuyerBrokerRep ? (
                                                <View style={{ marginTop: 15, alignItems: 'center' }}>
                                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                                </View>
                                            ) : (
                                                <BottomSheetDropdown
                                                    icon={<Feather name="user-check" size={18} color={COLORS.secondary} />}
                                                    label="Buyer Broker Representative"
                                                    required={true}
                                                    placeholder="Select representative..."
                                                    value={buyerBrokerRep}
                                                    options={buyerBrokerRepOptions}
                                                    onSelect={setBuyerBrokerRep}
                                                    disabled={isBuyerBrokerRepDisabled}
                                                />
                                            )}

                                            <View style={{ marginBottom: 15 }}>
                                                <SubSectionHeader icon={<Feather name="dollar-sign" size={16} color={COLORS.white} />} title="Brokerage Details" />
                                                <LabelWithIcon icon={<Feather name="dollar-sign" size={18} color={COLORS.success} />} label="Seller Brokerage Amount" />
                                                <CustomInput
                                                    placeholder="Enter seller brokerage amount..."
                                                    value={sellerBrokerageAmount}
                                                    onChangeText={setSellerBrokerageAmount}
                                                    keyboardType="numeric"
                                                />
                                            </View>

                                            <BottomSheetDropdown
                                                icon={<Feather name="percent" size={18} color={COLORS.success} />}
                                                label="Seller Brokerage Unit"
                                                placeholder="Select unit..."
                                                value={sellerBrokerageUnit}
                                                options={brokerageUnitOptions}
                                                onSelect={setSellerBrokerageUnit}
                                            />

                                            <View style={{ marginBottom: 15 }}>
                                                <LabelWithIcon icon={<Feather name="dollar-sign" size={18} color={COLORS.success} />} label="Buyer Brokerage Amount" />
                                                <CustomInput
                                                    placeholder="Enter buyer brokerage amount..."
                                                    value={buyerBrokerageAmount}
                                                    onChangeText={setBuyerBrokerageAmount}
                                                    keyboardType="numeric"
                                                />
                                            </View>

                                            <BottomSheetDropdown
                                                icon={<Feather name="percent" size={18} color={COLORS.success} />}
                                                label="Buyer Brokerage Unit"
                                                placeholder="Select unit..."
                                                value={buyerBrokerageUnit}
                                                options={brokerageUnitOptions}
                                                onSelect={setBuyerBrokerageUnit}
                                            />
                                        </>
                                    )}
                                </AccordionItem>

                                {/* Section 4: Commodity Details */}
                                <AccordionItem
                                    title="Commodity Details"
                                    subtitle="Items, specifications, quantity & pricing"
                                    index={3}
                                    stepNumber={3}
                                    expanded={activeSection === 3}
                                    completed={isSectionCompleted(3)}
                                    error={isSectionError(3)}
                                    onToggle={toggleSection}
                                    onResetStep={() => handleResetStep(3)}
                                >
                                    {commodities.map((comm, commIndex) => (
                                        <View key={comm.id} style={{ marginBottom: 20 }}>
                                            {/* Commodity Header with Remove Button */}
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                                <Text style={{ ...FONTS.h6, color: COLORS.title }}>
                                                    Commodity {commIndex + 1}
                                                </Text>
                                                {commodities.length > 1 && (
                                                    <TouchableOpacity
                                                        onPress={() => removeCommodity(commIndex)}
                                                        style={{
                                                            padding: 8,
                                                            backgroundColor: COLORS.redLight,
                                                            borderRadius: 8
                                                        }}
                                                    >
                                                        <Feather name="trash-2" size={18} color={COLORS.danger} />
                                                    </TouchableOpacity>
                                                )}
                                            </View>

                                            {/* Commodity Selection Section */}
                                            <BottomSheetDropdown
                                                icon={<Feather name="box" size={18} color={COLORS.primary} />}
                                                label="Commodity"
                                                required={true}
                                                placeholder="Select commodity..."
                                                value={comm.commodity}
                                                options={commodityOptions}
                                                onSelect={(val) => handleCommodityChange(val, commIndex)}
                                                onOpen={() => {
                                                    const sellerCompanyId = getSelectedSellerCompanyId();
                                                    if (sellerCompanyId) {
                                                        dispatch(getCategoriesRequest(sellerCompanyId));
                                                    }
                                                }}
                                                loading={commodityLoading}
                                            />

                                            <BottomSheetDropdown
                                                icon={<Feather name="grid" size={18} color={COLORS.info} />}
                                                label="Subcategory"
                                                required={true}
                                                placeholder="Select subcategory..."
                                                value={comm.subcategory}
                                                options={comm.subcategoryOptions}
                                                onSelect={(val) => handleSubcategoryChange(val, commIndex)}
                                                disabled={!comm.commodity}
                                            />

                                            <BottomSheetDropdown
                                                icon={<Feather name="tag" size={18} color={COLORS.success} />}
                                                label="Variety (Jins)"
                                                required={true}
                                                placeholder="Select variety..."
                                                value={comm.variety}
                                                options={comm.varietyOptions}
                                                onSelect={(val) => updateCommodityField(commIndex, 'variety', val)}
                                                disabled={!comm.subcategory}
                                            />

                                            {/* Divider */}
                                            <View style={styles.sectionDivider} />

                                            {/* Specification & Rebate Section */}
                                            <BottomSheetDropdown
                                                icon={<Feather name="file-text" size={18} color={COLORS.secondary} />}
                                                label="Specification & Rebate Schedule"
                                                required={true}
                                                placeholder="Select option..."
                                                value={comm.specificationRebate}
                                                options={specificationOptions}
                                                onSelect={(val) => handleSpecificationChange(val, commIndex)}
                                            />

                                            {comm.specificationRebate === 'QualityAndRebateScheduleList' && (
                                                <BottomSheetDropdown
                                                    icon={<Feather name="list" size={18} color={COLORS.info} />}
                                                    label="Select Quality Rebate Schedule"
                                                    required={true}
                                                    placeholder="Select schedule..."
                                                    value={comm.qualityRebateScheduleId}
                                                    options={comm.qualityScheduleOptions || []}
                                                    onSelect={(val) => updateCommodityField(commIndex, 'qualityRebateScheduleId', val)}
                                                    onOpen={() => fetchFilteredSchedules(comm.commodity, commIndex)}
                                                    loading={!!comm.isLoadingSchedules}
                                                    disabled={!comm.commodity || !seller}
                                                />
                                            )}

                                            {comm.specificationRebate === 'manual' && (
                                                <View style={{ marginBottom: 15 }}>
                                                    <LabelWithIcon icon={<Feather name="file-plus" size={18} color={COLORS.primary} />} label="Upload Specification File" required={true} />
                                                    <TouchableOpacity onPress={() => handleFilePick(commIndex)}>
                                                        <View pointerEvents="none">
                                                            <CustomInput
                                                                placeholder="Select file from gallery..."
                                                                value={comm.specFilePath ? comm.specFilePath.split('/').pop() : ''}
                                                                icon={<Feather name="upload" size={20} color={COLORS.text} />}
                                                                iconPosition="right"
                                                                editable={false}
                                                            />
                                                        </View>
                                                    </TouchableOpacity>
                                                </View>
                                            )}

                                            {/* Divider */}
                                            <View style={styles.sectionDivider} />

                                            {/* Quantity Section */}
                                            <View style={{ marginBottom: 15 }}>
                                                <LabelWithIcon icon={<Feather name="layers" size={18} color={COLORS.primary} />} label="Quantity" required={true} />
                                                <CustomInput
                                                    placeholder="Enter quantity..."
                                                    value={comm.quantity}
                                                    onChangeText={(val) => updateCommodityField(commIndex, 'quantity', val)}
                                                    keyboardType="numeric"
                                                />
                                            </View>

                                            <BottomSheetDropdown
                                                icon={<Feather name="minimize-2" size={18} color={COLORS.info} />}
                                                label="Quantity Unit"
                                                required={true}
                                                placeholder="Select unit..."
                                                value={comm.quantityUnit}
                                                options={quantityUnitOptions}
                                                onSelect={(val) => updateCommodityField(commIndex, 'quantityUnit', val)}
                                            />

                                            <View style={{ marginBottom: 15 }}>
                                                <LabelWithIcon icon={<Feather name="percent" size={18} color={COLORS.warning} />} label="Quantity Tolerance" required={true} />
                                                <CustomInput
                                                    placeholder="Enter tolerance (e.g., 5%)"
                                                    value={comm.quantityTolerance}
                                                    onChangeText={(val) => updateCommodityField(commIndex, 'quantityTolerance', val)}
                                                />
                                            </View>

                                            {/* Divider */}
                                            <View style={styles.sectionDivider} />

                                            {/* Price Section */}
                                            <View style={{ marginBottom: 15 }}>
                                                <LabelWithIcon icon={<Feather name="dollar-sign" size={18} color={COLORS.success} />} label="Price" required={true} />
                                                <CustomInput
                                                    placeholder="Enter price..."
                                                    value={comm.price}
                                                    onChangeText={(val) => updateCommodityField(commIndex, 'price', val)}
                                                    keyboardType="numeric"
                                                />
                                            </View>

                                            <BottomSheetDropdown
                                                icon={<Feather name="corner-right-down" size={18} color={COLORS.success} />}
                                                label="Price Unit"
                                                required={true}
                                                placeholder="Select unit..."
                                                value={comm.pricePer}
                                                options={pricePerOptions}
                                                onSelect={(val) => updateCommodityField(commIndex, 'pricePer', val)}
                                            />

                                            {/* Separator between commodities */}
                                            {commIndex < commodities.length - 1 && (
                                                <View style={{
                                                    height: 2,
                                                    backgroundColor: '#E0E0E0',
                                                    marginVertical: 20
                                                }} />
                                            )}
                                        </View>
                                    ))}

                                    {/* Add Commodity Button */}
                                    <TouchableOpacity
                                        onPress={addCommodity}
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            padding: 15,
                                            backgroundColor: COLORS.blueLight,
                                            borderRadius: 10,
                                            borderWidth: 1,
                                            borderColor: COLORS.primary,
                                            borderStyle: 'dashed',
                                            marginTop: 10,
                                        }}
                                    >
                                        <Feather name="plus-circle" size={20} color={COLORS.primary} />
                                        <Text style={{ ...FONTS.font, color: COLORS.primary, marginLeft: 8, fontWeight: '600' }}>
                                            Add Another Commodity
                                        </Text>
                                    </TouchableOpacity>
                                </AccordionItem>

                                {/* Section 5: Delivery Details */}
                                <AccordionItem
                                    title="Logistics & Delivery"
                                    subtitle="Route, schedule, incoterm & delivery basis"
                                    index={4}
                                    stepNumber={4}
                                    expanded={activeSection === 4}
                                    completed={isSectionCompleted(4)}
                                    error={isSectionError(4)}
                                    onToggle={toggleSection}
                                    onResetStep={() => handleResetStep(4)}
                                >

                                    <SubSectionHeader icon={<Feather name="map-pin" size={16} color={COLORS.white} />} title="Origin & Destination" />
                                    <RouteLocationFields
                                        originLabel="Origin / Loading Location"
                                        originPlaceholder="Enter origin..."
                                        originValue={origin}
                                        originRequired={true}
                                        hasOriginPin={Boolean(originLatitude && originLongitude)}
                                        originSuggestions={originSuggestions}
                                        onChangeOrigin={fetchOriginSuggestions}
                                        onSelectOriginSuggestion={(item) => {
                                            setOrigin(item.display_name);
                                            setOriginLatitude(item.lat);
                                            setOriginLongitude(item.lon);
                                            setOriginSuggestions([]);
                                        }}
                                        onOpenOriginMap={() => {
                                            setOriginSuggestions([]);
                                            setMapPickerField('origin');
                                        }}
                                        destinationLabel="Destination / Unloading Location"
                                        destinationPlaceholder="Enter destination..."
                                        destinationValue={destination}
                                        destinationRequired={true}
                                        hasDestinationPin={Boolean(destinationLatitude && destinationLongitude)}
                                        destinationSuggestions={destinationSuggestions}
                                        onChangeDestination={fetchDestinationSuggestions}
                                        onSelectDestinationSuggestion={(item) => {
                                            setDestination(item.display_name);
                                            setDestinationLatitude(item.lat);
                                            setDestinationLongitude(item.lon);
                                            setDestinationSuggestions([]);
                                        }}
                                        onOpenDestinationMap={() => {
                                            setDestinationSuggestions([]);
                                            setMapPickerField('destination');
                                        }}
                                    />

                                    <SubSectionHeader icon={<Feather name="calendar" size={16} color={COLORS.white} />} title="Delivery Period" />
                                    <View style={{ marginTop: 15 }}>
                                        <LabelWithIcon icon={<Feather name="calendar" size={18} color={COLORS.warning} />} label="Delivery Period From" required={true} />
                                        <TouchableOpacity onPress={() => openDatePicker('from')}>
                                            <View pointerEvents="none">
                                                <CustomInput
                                                    placeholder="Select date..."
                                                    value={deliveryFrom}
                                                    icon={<Feather name="calendar" size={20} color={COLORS.text} />}
                                                    editable={false}
                                                />
                                            </View>
                                        </TouchableOpacity>
                                    </View>

                                    <View style={{ marginTop: 15 }}>
                                        <LabelWithIcon icon={<Feather name="calendar" size={18} color={COLORS.error} />} label="Delivery Period To" required={true} />
                                        <TouchableOpacity onPress={() => openDatePicker('to')}>
                                            <View pointerEvents="none">
                                                <CustomInput
                                                    placeholder="Select date..."
                                                    value={deliveryTo}
                                                    icon={<Feather name="calendar" size={20} color={COLORS.text} />}
                                                    editable={false}
                                                />
                                            </View>
                                        </TouchableOpacity>
                                    </View>

                                    {daysDifference !== '' && (
                                        <View style={{ marginTop: 10, padding: 12, backgroundColor: '#E3F2FD', borderRadius: 8 }}>
                                            <Text style={{ ...FONTS.font, color: COLORS.primary }}>
                                                Delivery Period: {daysDifference} day{daysDifference !== 1 ? 's' : ''}
                                            </Text>
                                        </View>
                                    )}

                                    <SubSectionHeader icon={<Feather name="file-text" size={16} color={COLORS.white} />} title="Incoterm & Delivery Terms" />
                                    <BottomSheetDropdown
                                        icon={<Feather name="globe" size={18} color={COLORS.primary} />}
                                        label="Incoterm"
                                        required={true}
                                        placeholder="Select incoterm..."
                                        value={incoterm}
                                        options={incotermOptions}
                                        onSelect={handleIncotermChange}
                                    />


                                    <BottomSheetDropdown
                                        icon={<Feather name="anchor" size={18} color={COLORS.primary} />}
                                        label="Delivery Basis"
                                        required={true}
                                        placeholder="Select basis..."
                                        value={deliveryBasis}
                                        options={deliveryBasisOptions}
                                        onSelect={setDeliveryBasis}
                                    />

                                    <BottomSheetDropdown
                                        icon={<Feather name="check-circle" size={18} color={COLORS.success} />}
                                        label="Final Quantity & Quality at"
                                        required={true}
                                        placeholder="Select location..."
                                        value={finalQuantityQuality}
                                        options={finalQualityOptions}
                                        onSelect={setFinalQuantityQuality}
                                    />
                                </AccordionItem>

                                {/* Section 6: Payment & Terms */}
                                <AccordionItem
                                    title="Payment & Terms"
                                    subtitle="Financial conditions and additional terms"
                                    index={5}
                                    stepNumber={5}
                                    expanded={activeSection === 5}
                                    completed={isSectionCompleted(5)}
                                    error={isSectionError(5)}
                                    onToggle={toggleSection}
                                    onResetStep={() => handleResetStep(5)}
                                >
                                    <View style={{ marginBottom: 15 }}>
                                        <LabelWithIcon icon={<Feather name="credit-card" size={18} color={COLORS.info} />} label="Payment Terms" required={true} />
                                        <CustomInput
                                            placeholder="e.g. 100% payment before delivery"
                                            value={paymentTerm}
                                            onChangeText={setPaymentTerm}
                                            multiline
                                        />
                                    </View>

                                    {/*
                                <View style={{ marginBottom: 15 }}>
                                    <LabelWithIcon icon={<Feather name="clock" size={18} color={COLORS.info} />} label="Free Time" required={true} />
                                    <CustomInput
                                        placeholder="Enter free time..."
                                        value={freeTime}
                                        onChangeText={setFreeTime}
                                        keyboardType="numeric"
                                    />
                                </View>

                                <BottomSheetDropdown
                                    icon={<Feather name="clock" size={18} color={COLORS.info} />}
                                    label="Free Time Unit"
                                    required={true}
                                    placeholder="Select unit..."
                                    value={freeTimePer}
                                    options={timeUnitOptions}
                                    onSelect={setFreeTimePer}
                                />

                                <View style={{ marginBottom: 15 }}>
                                    <LabelWithIcon icon={<Feather name="alert-circle" size={18} color={COLORS.danger} />} label="Demurrage" required={true} />
                                    <CustomInput
                                        placeholder="Enter demurrage..."
                                        value={demurrage}
                                        onChangeText={setDemurrage}
                                        keyboardType="numeric"
                                    />
                                </View>

                                <BottomSheetDropdown
                                    icon={<Feather name="clock" size={18} color={COLORS.secondary} />}
                                    label="Demurrage Unit"
                                    required={true}
                                    placeholder="Select unit..."
                                    value={demurragePer}
                                    options={timeUnitOptions}
                                    onSelect={setDemurragePer}
                                />
                                */}

                                    <View style={{ marginBottom: 15 }}>
                                        <LabelWithIcon icon={<Feather name="file-text" size={18} color={COLORS.secondary} />} label="Other Terms & Conditions" />
                                        <CustomInput
                                            placeholder="Free Time, Demurrage or any other T&C..."
                                            value={otherTerms}
                                            onChangeText={setOtherTerms}
                                            multiline
                                            numberOfLines={4}
                                        />
                                    </View>
                                </AccordionItem>

                                {/* Step 6: Full Contract Summary */}
                                {activeSection === 6 && (
                                    <ContractSummaryStep
                                        sections={summarySections}
                                        completedCount={completedStepCount}
                                        totalRequiredSteps={REQUIRED_STEP_INDICES.length}
                                        onEditStep={goToStep}
                                    />
                                )}
                            </Animated.View>
                        )}

                    </ScrollView>

                    {/* Slim Bottom Action Bar */}
                    {activeTab && (
                        <View style={[styles.bottomActions, { paddingBottom: 10 + insets.bottom }]}>
                            {activeSection > 0 && (
                                <TouchableOpacity
                                    activeOpacity={0.78}
                                    onPress={handleBack}
                                    style={styles.backActionButton}
                                    disabled={isCreating}
                                    accessibilityLabel="Previous step"
                                >
                                    <Feather name="arrow-left" size={18} color={COLORS.title} />
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                activeOpacity={0.85}
                                onPress={handleNext}
                                style={[styles.actionButton, { backgroundColor: COLORS.primary }]}
                                disabled={isCreating}
                            >
                                {isCreating ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <View style={styles.primaryBtnContent}>
                                        <Text style={styles.primaryBtnText}>
                                            {activeSection === 6
                                                ? 'Submit Contract'
                                                : activeSection === 5
                                                    ? 'Summary'
                                                    : `Next: ${NEXT_STEP_LABELS[activeSection] || 'Continue'}`}
                                        </Text>
                                        <Feather
                                            name={activeSection === 6 ? 'check' : 'arrow-right'}
                                            size={16}
                                            color={COLORS.white}
                                        />
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Date Picker */}
                    {showDatePicker && (
                        <DateTimePicker
                            value={dateValue}
                            mode="date"
                            display="default"
                            onChange={onDateChange}
                        />
                    )}
                </KeyboardAvoidingView>
            )}

            {/* Prerequisites Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={showPrerequisiteModal}
                onRequestClose={() => {
                    navigation.goBack();
                }}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: COLORS.overlayDark,
                    justifyContent: 'center',
                    padding: 20
                }}>
                    <View style={{
                        backgroundColor: COLORS.white,
                        borderRadius: SIZES.radius_md,
                        padding: 25,
                        ...GlobalStyleSheet.shadow
                    }}>
                        <View style={{ alignItems: 'center', marginBottom: 20 }}>
                            <View style={{
                                width: 60,
                                height: 60,
                                borderRadius: 30,
                                backgroundColor: COLORS.primaryLight,
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginBottom: 15
                            }}>
                                <Feather name="alert-triangle" size={32} color={COLORS.primary} />
                            </View>
                            <Text style={{ ...FONTS.h4, color: COLORS.title, textAlign: 'center', marginBottom: 8 }}>
                                Action Required
                            </Text>
                            <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center' }}>
                                Please complete the following requirements to create a contract.
                            </Text>
                        </View>

                        <ScrollView style={{ marginBottom: 20, maxHeight: 400 }}>
                            {missingItems.map((item, index) => (
                                <View key={index} style={{
                                    marginBottom: 15,
                                    padding: 20,
                                    borderRadius: 16, // Slightly more rounded
                                    borderWidth: 1,
                                    borderColor: COLORS.primaryAlpha, // Subtle primary border
                                    backgroundColor: COLORS.pinkLight, // Beautiful subtle pink background
                                    // Soft colored shadow
                                    shadowColor: COLORS.primary,
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.08,
                                    shadowRadius: 12,
                                    elevation: 3,
                                }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                        <View style={{
                                            padding: 8,
                                            borderRadius: 8,
                                            backgroundColor: COLORS.white,
                                            marginRight: 12
                                        }}>
                                            <Feather
                                                name={item.type === 'Profile' ? 'user' : item.type === 'Entity' ? 'briefcase' : item.type === 'Party' ? 'users' : 'box'}
                                                size={20}
                                                color={COLORS.primary}
                                            />
                                        </View>
                                        <Text style={{ ...FONTS.h6, color: COLORS.title, fontSize: 16 }}>{item.label}</Text>
                                    </View>

                                    <Text style={{
                                        ...FONTS.font,
                                        color: COLORS.text,
                                        marginBottom: 18,
                                        lineHeight: 22,
                                        fontSize: 13,
                                        opacity: 0.8
                                    }}>
                                        {item.desc}
                                    </Text>

                                    <TouchableOpacity
                                        onPress={() => navigateToPrereq(item.route)}
                                        style={{
                                            backgroundColor: COLORS.white,
                                            borderRadius: 12,
                                            paddingVertical: 12,
                                            alignItems: 'center',
                                            width: '100%',
                                            shadowColor: COLORS.shadowLight,
                                            shadowOffset: { width: 0, height: 2 },
                                            shadowOpacity: 1,
                                            shadowRadius: 4,
                                            elevation: 1
                                        }}
                                    >
                                        <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '700' }}>{item.btnLabel}</Text>
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </ScrollView>

                        <CustomButton
                            title="Go Back"
                            onPress={() => navigation.goBack()}
                            color={COLORS.light}
                            textColor={COLORS.title}
                        />
                    </View>
                </View>
            </Modal>
            {/* Map Location Picker Modal */}
            <LocationPickerModal
                visible={mapPickerField !== null}
                title={mapPickerField === 'destination' ? 'Select Destination Location' : 'Select Origin Location'}
                initialAddress={mapPickerField === 'destination' ? destination : origin}
                initialLatitude={mapPickerField === 'destination' ? destinationLatitude : originLatitude}
                initialLongitude={mapPickerField === 'destination' ? destinationLongitude : originLongitude}
                onClose={() => setMapPickerField(null)}
                onConfirm={handleConfirmMapLocation}
            />

            {/* Custom Premium Alert */}
            <CustomAlert
                visible={alertVisible}
                title={alertTitle}
                message={alertMessage}
                type={alertType}
                confirmText={alertConfirmText}
                cancelText={alertCancelText}
                onConfirm={() => {
                    setAlertVisible(false);
                    if (alertConfirmHandler) {
                        alertConfirmHandler();
                    }
                }}
                onCancel={alertType === 'confirm' ? () => {
                    setAlertVisible(false);
                    if (alertCancelHandler) {
                        alertCancelHandler();
                    }
                } : undefined}
            />

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    headerIconBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: '#F4F5F7',
        borderWidth: 1,
        borderColor: '#E6E8EC',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerIconBtnActive: {
        backgroundColor: COLORS.primaryLight,
        borderColor: `${COLORS.primary}45`,
    },
    stepCard: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: COLORS.borderColorLight,
        overflow: 'hidden',
    },
    stepCardHeader: {
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F4F5F7',
    },
    stepCardTitle: {
        ...FONTS.h6,
        fontSize: 15,
        color: COLORS.title,
    },
    stepCardSubtitle: {
        ...FONTS.fontXs,
        fontSize: 11.5,
        color: COLORS.label,
        marginTop: 2,
    },
    stepCardBody: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        paddingTop: 2,
    },
    backActionButton: {
        width: 42,
        height: 42,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F4F5F7',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    primaryBtnContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    primaryBtnText: {
        fontSize: 13.5,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '600',
        color: COLORS.white,
    },
    accordionCard: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: COLORS.grayLight,
        overflow: 'hidden',
    },
    accordionCardActive: {
        borderColor: COLORS.primary,
        elevation: 2,
    },
    accordionCardError: {
        borderColor: COLORS.danger,
    },
    accordionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: COLORS.offWhite,
    },
    accordionBody: {
        padding: 16,
        paddingTop: 0,
    },
    accordionTitle: {
        ...FONTS.font,
        fontWeight: '600',
        color: COLORS.text,
        fontSize: 15,
    },
    stepIndicator: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: COLORS.grayBgLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    stepIndicatorActive: {
        backgroundColor: COLORS.primary,
    },
    stepIndicatorCompleted: {
        backgroundColor: COLORS.success,
    },
    stepIndicatorError: {
        backgroundColor: COLORS.danger,
    },
    stepNumber: {
        ...FONTS.fontXs,
        color: COLORS.text,
        fontWeight: '600',
    },
    errorText: {
        ...FONTS.fontXs,
        color: COLORS.danger,
        marginTop: 10,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: COLORS.overlay,
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '70%',
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 20,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.grayLight,
    },
    modalItem: {
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.grayHeader,
    },
    bottomActions: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        paddingHorizontal: 15,
        paddingTop: 10,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderColorLight,
        elevation: 6,
    },
    actionButton: {
        height: 40,
        borderRadius: 10,
        paddingHorizontal: 18,
        marginLeft: 'auto',
        alignItems: 'center',
        justifyContent: 'center',
    },
    sectionDivider: {
        height: 1,
        backgroundColor: COLORS.grayBorder,
        marginVertical: 20,
        marginHorizontal: -16,
    },
    suggestionsContainer: {
        backgroundColor: COLORS.white,
        borderColor: COLORS.borderColor || COLORS.grayLight,
        borderWidth: 1,
        borderRadius: 8,
        marginTop: 5,
        marginBottom: 15,
        elevation: 3,
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        zIndex: 1000,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 15,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.grayHeader,
    },
    suggestionText: {
        ...FONTS.font,
        color: COLORS.title,
        flex: 1,
    },
});

export default CreateNewContract;
