import React, { useState, useRef, useMemo, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, LayoutAnimation, Platform, UIManager, FlatList, KeyboardAvoidingView, Modal, TouchableWithoutFeedback, ActivityIndicator } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import ComingSoon from '../../components/ComingSoon';
import Feather from 'react-native-vector-icons/Feather';
import CustomInput from '../../components/Input/CustomInput';
import CustomButton from '../../components/CustomButton';
import { format, differenceInDays } from 'date-fns';
import DateTimePicker from '@react-native-community/datetimepicker';
import ImagePicker from 'react-native-image-crop-picker';
import CustomAlert from '../../components/Modal/CustomAlert';

// Redux actions
import { getAllPartiesRequest } from '../../store/slices/party/allParty';
import { getAllEntitiesRequest } from '../../store/slices/entity/allEntity';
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
        <View style={{ marginRight: 8 }}>{icon}</View>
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

// Accordion Item Component
const AccordionItem = ({ title, index, stepNumber, expanded, completed, error, onToggle, children }) => {
    return (
        <View style={[
            styles.accordionCard,
            expanded && styles.accordionCardActive,
            error && styles.accordionCardError
        ]}>
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => onToggle(index)}
                style={styles.accordionHeader}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={[
                        styles.stepIndicator,
                        expanded && styles.stepIndicatorActive,
                        completed && styles.stepIndicatorCompleted,
                        error && styles.stepIndicatorError
                    ]}>
                        {completed ? (
                            <Feather name="check" size={12} color={COLORS.white} />
                        ) : (
                            <Text style={[styles.stepNumber, expanded && { color: COLORS.white }, error && { color: COLORS.white }]}>{stepNumber || (index + 1)}</Text>
                        )}
                    </View>
                    <Text style={[
                        styles.accordionTitle,
                        expanded && { color: COLORS.title },
                        error && { color: COLORS.danger }
                    ]}>{title}</Text>
                </View>
                <Feather
                    name={expanded ? "chevron-up" : (completed ? "check-circle" : "chevron-down")}
                    size={20}
                    color={completed ? COLORS.success : (error ? COLORS.danger : COLORS.text)}
                />
            </TouchableOpacity>
            {expanded && (
                <View style={styles.accordionBody}>
                    {children}
                    {error && <Text style={styles.errorText}>Please complete all required fields.</Text>}
                </View>
            )}
        </View>
    );
};

// Bottom Sheet Dropdown Component
const BottomSheetDropdown = ({ value, options, onSelect, placeholder, label, required, disabled, style, title, icon }) => {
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
            <TouchableOpacity onPress={() => !disabled && setModalVisible(true)} disabled={disabled}>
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
    const { categories, subcategories, varieties, isLoading: commodityLoading } = useSelector(state => state.addQualityandRebate);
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

    const showAlert = (title, message, type = 'info', onConfirm = null) => {
        setAlertTitle(title);
        setAlertMessage(message);
        setAlertType(type);
        setAlertConfirmHandler(() => onConfirm);
        setAlertVisible(true);
    };

    // Active Accordion Section
    const [activeSection, setActiveSection] = useState(0);
    const [errorSections, setErrorSections] = useState({});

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
    const [sellerBrokerageUnit, setSellerBrokerageUnit] = useState('');
    const [buyerBrokerageAmount, setBuyerBrokerageAmount] = useState('');
    const [buyerBrokerageUnit, setBuyerBrokerageUnit] = useState('');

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
            quantityUnit: '',
            quantityTolerance: '',
            price: '',
            pricePer: '',
            subcategoryOptions: [],
            varietyOptions: [],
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

    // Fetch initial data
    useEffect(() => {
        dispatch(getAllPartiesRequest());
        dispatch(getAllEntitiesRequest());
        dispatch(getAllSchedulesRequest());
        dispatch(getCategoriesRequest());
    }, [dispatch]);

    // Handle contract creation success/error
    useEffect(() => {
        if (createSuccess) {
            showAlert('Success', 'Contract created successfully', 'success', () => {
                dispatch(resetCreateContract());
                navigation.goBack();
            });
        }

        if (createError) {
            showAlert('Error', createError || 'Failed to create contract', 'error');
        }
    }, [createSuccess, createError, dispatch, navigation]);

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
        console.log('Categories received:', categories);
        if (categories && categories.length > 0) {
            const mapped = categories.map(c => {
                console.log('Mapping category:', c);
                return { value: c.id, label: c.category_name };
            });
            console.log('Commodity options mapped:', mapped);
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
        setSellerBrokerageUnit('');
        setBuyerBrokerageAmount('');
        setBuyerBrokerageUnit('');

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
            quantityUnit: '',
            quantityTolerance: '',
            price: '',
            pricePer: '',
            subcategoryOptions: [],
            varietyOptions: [],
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

    // Handle Entity Selection - Auto-populate based on tab
    const handleEntityChange = (entityId) => {
        setSelectedEntity(entityId);

        if (activeTab === '2') {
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

        if (!selectedEntity || activeTab !== '1') return;

        const selectedEntityObj = entities.find(e => e.id === selectedEntity);
        if (!selectedEntityObj) return;

        if (value === 'Both') {
            // Auto-populate both broker fields with entity
            setSellerBrokerOptions([{ value: selectedEntityObj.id, label: selectedEntityObj.entity_name }]);
            setBuyerBrokerOptions([{ value: selectedEntityObj.id, label: selectedEntityObj.entity_name }]);
            setSellerBroker(selectedEntity);
            setBuyerBroker(selectedEntity);
            setIsSellerBrokerDisabled(true);
            setIsBuyerBrokerDisabled(true);

            // Fetch both broker representatives from entity
            dispatch(getSellerBrokerRepresentativesRequest({ entityId: selectedEntity }));
            dispatch(getBuyerBrokerRepresentativesRequest({ entityId: selectedEntity }));
        } else if (value === 'Seller') {
            // Auto-populate seller broker with entity, buyer broker from party dropdown
            setSellerBrokerOptions([{ value: selectedEntityObj.id, label: selectedEntityObj.entity_name }]);
            setBuyerBrokerOptions(partyOptions);
            setSellerBroker(selectedEntity);
            setIsSellerBrokerDisabled(true);
            setBuyerBroker('');
            setIsBuyerBrokerDisabled(false);

            dispatch(getSellerBrokerRepresentativesRequest({ entityId: selectedEntity }));
            dispatch(resetBuyerBrokerRepresentatives());
        } else if (value === 'Buyer') {
            // Auto-populate buyer broker with entity, seller broker from party dropdown
            setBuyerBrokerOptions([{ value: selectedEntityObj.id, label: selectedEntityObj.entity_name }]);
            setSellerBrokerOptions(partyOptions);
            setBuyerBroker(selectedEntity);
            setIsBuyerBrokerDisabled(true);
            setSellerBroker('');
            setIsSellerBrokerDisabled(false);

            dispatch(getBuyerBrokerRepresentativesRequest({ entityId: selectedEntity }));
            dispatch(resetSellerBrokerRepresentatives());
        }
    };

    // Handle Seller Change - Fetch representatives
    const handleSellerChange = (sellerId) => {
        setSeller(sellerId);
        setSellerRep('');
        dispatch(resetSellerRepresentatives());

        if (sellerId) {
            dispatch(getSellerRepresentativesRequest({ entityId: sellerId }));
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
        const updatedCommodities = [...commodities];
        updatedCommodities[index].commodity = categoryId;
        updatedCommodities[index].subcategory = '';
        updatedCommodities[index].variety = '';
        updatedCommodities[index].subcategoryOptions = [];
        updatedCommodities[index].varietyOptions = [];
        setCommodities(updatedCommodities);

        if (categoryId) {
            dispatch(getSubcategoriesRequest(categoryId));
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
        const updatedCommodities = [...commodities];
        updatedCommodities[index].specificationRebate = value;
        updatedCommodities[index].qualityRebateScheduleId = '';
        updatedCommodities[index].specFilePath = '';
        setCommodities(updatedCommodities);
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
            quantityUnit: '',
            quantityTolerance: '',
            price: '',
            pricePer: '',
            subcategoryOptions: [],
            varietyOptions: [],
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
        if (!entitiesLoading && !partiesLoading && !commodityLoading) {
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

            if (missing.length > 0) {
                setMissingItems(missing);
                setShowPrerequisiteModal(true);
            } else {
                setShowPrerequisiteModal(false);
            }
        }
    }, [entities, parties, categories, authUser, entitiesLoading, partiesLoading, commodityLoading]);

    const navigateToPrereq = (route) => {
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

    // Toggle Section
    const toggleSection = (index) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setActiveSection(activeSection === index ? null : index);
    };

    // Handle Next
    const handleNext = () => {
        const currentIndex = activeSection !== null ? activeSection : 0;
        const isValid = validateSection(currentIndex);

        if (isValid) {
            setErrorSections(prev => ({ ...prev, [currentIndex]: false }));

            if (currentIndex < 5) {
                const nextIndex = (currentIndex + 1) === 1 ? 2 : (currentIndex + 1);
                toggleSection(nextIndex);
            } else {
                // Submit contract
                handleSubmit();
            }
        } else {
            setErrorSections(prev => ({ ...prev, [currentIndex]: true }));
            showAlert('Validation Error', 'Please complete all required fields before proceeding', 'warning');
        }
    };

    // Handle Back
    const handleBack = () => {
        if (activeSection > 0) {
            const prevIndex = (activeSection - 1) === 1 ? 0 : (activeSection - 1);
            toggleSection(prevIndex);
        }
    };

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
            <Header titleLeft leftIcon={'back'} title={'Create New Contract'} />
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={{ paddingBottom: 150, paddingHorizontal: 20, paddingTop: 25 }}>

                    {/* Premium Header - Broker Contract Mode */}
                    <View style={{ marginBottom: 25 }}>
                        <View style={{
                            backgroundColor: COLORS.white,
                            borderRadius: SIZES.radius_md,
                            padding: 20,
                            ...GlobalStyleSheet.shadow,
                            alignItems: 'center'
                        }}>
                            <View style={{
                                width: 50,
                                height: 50,
                                borderRadius: 25,
                                backgroundColor: COLORS.primaryLight,
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginBottom: 15
                            }}>
                                <Feather name="briefcase" size={24} color={COLORS.primary} />
                            </View>
                            <Text style={{ ...FONTS.h4, color: COLORS.title, marginBottom: 5 }}>Broker Contract</Text>
                            <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center' }}>
                                Create a new contract as a Broker. Fill in the details below.
                            </Text>
                        </View>
                    </View>

                    {/* Show form sections only when tab is selected (always true now) */}
                    {activeTab && (
                        <>
                            {/* Section 1: Entity & Broker Selection */}
                            <AccordionItem
                                title="Which Entity do you want to use.."
                                index={0}
                                stepNumber={1}
                                expanded={activeSection === 0}
                                completed={isSectionCompleted(0)}
                                error={isSectionError(0)}
                                onToggle={toggleSection}
                            >
                                <BottomSheetDropdown
                                    icon={<Feather name="layers" size={18} color={COLORS.primary} />}
                                    label="Select Your Entity"
                                    required={true}
                                    placeholder="Select entity..."
                                    value={selectedEntity}
                                    options={entityOptions}
                                    onSelect={handleEntityChange}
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
                                index={2}
                                stepNumber={2}
                                expanded={activeSection === 2}
                                completed={isSectionCompleted(2)}
                                error={isSectionError(2)}
                                onToggle={toggleSection}
                            >
                                <SubSectionHeader icon={<Feather name="users" size={16} color={COLORS.white} />} title="Seller & Buyer" />
                                <BottomSheetDropdown
                                    icon={<Feather name="user" size={18} color={COLORS.primary} />}
                                    label="Seller"
                                    required={true}
                                    placeholder="Select seller..."
                                    value={seller}
                                    options={activeTab === '1' ? partyOptions : sellerOptions}
                                    onSelect={handleSellerChange}
                                    disabled={isSellerDisabled}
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
                                    options={activeTab === '1' ? partyOptions : buyerOptions}
                                    onSelect={handleBuyerChange}
                                    disabled={isBuyerDisabled}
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
                                index={3}
                                stepNumber={3}
                                expanded={activeSection === 3}
                                completed={isSectionCompleted(3)}
                                error={isSectionError(3)}
                                onToggle={toggleSection}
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
                                                options={qualityScheduleOptions}
                                                onSelect={(val) => updateCommodityField(commIndex, 'qualityRebateScheduleId', val)}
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
                                title=" Logistic  & Delivery "
                                index={4}
                                stepNumber={4}
                                expanded={activeSection === 4}
                                completed={isSectionCompleted(4)}
                                error={isSectionError(4)}
                                onToggle={toggleSection}
                            >

                                <SubSectionHeader icon={<Feather name="map-pin" size={16} color={COLORS.white} />} title="Origin & Destination" />
                                <View style={{ marginBottom: 15 }}>
                                    <LabelWithIcon icon={<Feather name="map-pin" size={18} color={COLORS.info} />} label="Origin / Loading Location " required={true} />
                                    <CustomInput
                                        placeholder="Enter origin..."
                                        value={origin}
                                        onChangeText={fetchOriginSuggestions}
                                    />
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.textLight, marginTop: -8, marginBottom: 12 }}>Type at least 3 characters to search</Text>
                                    {originSuggestions.length > 0 && (
                                        <View style={styles.suggestionsContainer}>
                                            {originSuggestions.map((item) => (
                                                <TouchableOpacity
                                                    key={item.place_id}
                                                    style={styles.suggestionItem}
                                                    onPress={() => {
                                                        setOrigin(item.display_name);
                                                        setOriginLatitude(item.lat);
                                                        setOriginLongitude(item.lon);
                                                        setOriginSuggestions([]);
                                                    }}
                                                >
                                                    <Feather name="map-pin" size={14} color={COLORS.textLight} style={{ marginRight: 8 }} />
                                                    <Text style={styles.suggestionText} numberOfLines={2}>
                                                        {item.display_name}
                                                    </Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    )}
                                </View>

                                <View style={{ marginBottom: 15 }}>
                                    <LabelWithIcon icon={<Feather name="map" size={18} color={COLORS.success} />} label="Destination / Unloading Location " required={true} />
                                    <CustomInput
                                        placeholder="Enter destination..."
                                        value={destination}
                                        onChangeText={fetchDestinationSuggestions}
                                    />
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.textLight, marginTop: -8, marginBottom: 12 }}>Type at least 3 characters to search</Text>
                                    {destinationSuggestions.length > 0 && (
                                        <View style={styles.suggestionsContainer}>
                                            {destinationSuggestions.map((item) => (
                                                <TouchableOpacity
                                                    key={item.place_id}
                                                    style={styles.suggestionItem}
                                                    onPress={() => {
                                                        setDestination(item.display_name);
                                                        setDestinationLatitude(item.lat);
                                                        setDestinationLongitude(item.lon);
                                                        setDestinationSuggestions([]);
                                                    }}
                                                >
                                                    <Feather name="map-pin" size={14} color={COLORS.textLight} style={{ marginRight: 8 }} />
                                                    <Text style={styles.suggestionText} numberOfLines={2}>
                                                        {item.display_name}
                                                    </Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    )}
                                </View>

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
                                    onSelect={setIncoterm}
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
                                index={5}
                                stepNumber={5}
                                expanded={activeSection === 5}
                                completed={isSectionCompleted(5)}
                                error={isSectionError(5)}
                                onToggle={toggleSection}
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
                        </>
                    )}

                </ScrollView>

                {/* Bottom Action Buttons - Only show when tab is selected */}
                {activeTab && (
                    <View style={[styles.bottomActions, { paddingBottom: 20 + insets.bottom }]}>
                        <TouchableOpacity
                            onPress={handleNext}
                            style={[styles.actionButton, { backgroundColor: COLORS.primary, flex: 1 }]}
                            disabled={isCreating}
                        >
                            {isCreating ? (
                                <ActivityIndicator size="small" color={COLORS.white} />
                            ) : (
                                <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.white }}>
                                    {activeSection === 5 ? 'Submit Contract' : 'Continue'}
                                </Text>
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
        padding: 20,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.grayLight,
        elevation: 10,
    },
    actionButton: {
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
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
