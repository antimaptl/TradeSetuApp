import React, { useState, useRef, useEffect } from 'react';
import {
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    Modal,
    FlatList,
    StyleSheet,
    TouchableWithoutFeedback,
    Platform,
    Animated,
    Dimensions,
    Easing,
    Image,
    RefreshControl,
    ActivityIndicator,
    TextInput,
    PermissionsAndroid,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import CustomButton from '../../components/CustomButton';
import CustomAlert from '../../components/Modal/CustomAlert';
import AdvanceFilter from '../../components/Filter/AdvanceFilter';
import Feather from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import {
    searchContractsRequest,
    clearSearchResults,
    resetSendNewInvoice
} from '../../store/slices/invoice/sendNewInvoice/sendNewInvoiceSlice';
import {
    sendInvoiceRequest,
    resetSendInvoice
} from '../../store/slices/invoice/addInvoice/sendInvoiceSlice';
import { getAllPartiesRequest } from '../../store/slices/party/allParty/allPartySlice';
import { getAllEntitiesRequest } from '../../store/slices/entity/allEntity/allEntitySlice';
import { getAllCommoditiesRequest } from '../../store/slices/commodity/allCommodity/allCommoditySlice';
import { getAllContractsRequest } from '../../store/slices/contract/allContract/allContractSlice';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const SendNewInvoice = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const { contracts, loading, error } = useSelector((state) => state.sendNewInvoice);
    const { loading: sendingInvoice, success: invoiceSent, error: invoiceError } = useSelector((state) => state.sendInvoice);

    // Fetch data from Redux store
    const { parties } = useSelector((state) => state.allParty);
    const { entities } = useSelector((state) => state.allEntity);
    const { commodities } = useSelector((state) => state.allCommodity);
    const { contracts: allContracts } = useSelector((state) => state.allContract);

    // Dropdown options state
    const [sellerOptions, setSellerOptions] = useState([]);
    const [buyerOptions, setBuyerOptions] = useState([]);
    const [commodityOptions, setCommodityOptions] = useState([]);



    // Form State
    const [sellerName, setSellerName] = useState('');
    const [buyerName, setBuyerName] = useState('');
    const [commodity, setCommodity] = useState('');
    const [contractNo, setContractNo] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [price, setPrice] = useState('');
    const [searchParams, setSearchParams] = useState({});

    // Validation State
    const [validationError, setValidationError] = useState('');
    const [touched, setTouched] = useState(false);

    // Filter States
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [quickSearch, setQuickSearch] = useState('');
    const [hasSearched, setHasSearched] = useState(false);

    // Modal / Dropdown State
    const [modalVisible, setModalVisible] = useState(false);
    const [activeSelection, setActiveSelection] = useState('');

    // Refresh State
    const [refreshing, setRefreshing] = useState(false);

    // Invoice Modal State
    const [invoiceModalVisible, setInvoiceModalVisible] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Invoice Form Data
    const [invoiceDate, setInvoiceDate] = useState(''); // YYYY-MM-DD
    const [paymentDueDate, setPaymentDueDate] = useState(''); // YYYY-MM-DD

    const [invoiceCommodityDetails, setInvoiceCommodityDetails] = useState([]);
    const [contractValue, setContractValue] = useState(0);
    const [advancePaymentMethod, setAdvancePaymentMethod] = useState("percentage");
    const [advancePercentage, setAdvancePercentage] = useState(20);
    const [advanceAmount, setAdvanceAmount] = useState(0);

    // Upload State
    const [uploadedImage, setUploadedImage] = useState(null);

    // Date Picker State
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [activeDateField, setActiveDateField] = useState(''); // 'from', 'to', 'invoice', 'payment'
    const [pickerDate, setPickerDate] = useState(new Date());

    // Image Picker State
    const [imagePickerModal, setImagePickerModal] = useState(false);
    const { width: screenWidth } = Dimensions.get('window');
    const imagePickerAnim = useRef(new Animated.Value(screenWidth)).current;

    // Alert State
    const [alertData, setAlertData] = useState({ visible: false, title: '', message: '', type: 'info' });

    useEffect(() => {
        if (imagePickerModal) {
            Animated.spring(imagePickerAnim, {
                toValue: 0,
                friction: 8,
                tension: 50,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(imagePickerAnim, {
                toValue: screenWidth,
                duration: 250,
                useNativeDriver: true,
            }).start();
        }
    }, [imagePickerModal, imagePickerAnim, screenWidth]);

    // --- Helpers ---
    const convertToKG = (quantity, unit) => {
        const conversions = { 'Quintal': 100, 'Metric Ton': 1000, 'KG': 1, 'Liter': 1 };
        return quantity * (conversions[unit] || 1);
    }

    const getContractCommodities = contract => contract?.commodityDetails || contract?.commodity_details || [];

    const calculateContractValue = commodities => {
        if (!commodities || commodities.length === 0) return 0;
        return commodities.reduce((total, commodity) => {
            const quantity = parseFloat(commodity.quantity) || 0;
            const price = parseFloat(commodity.price) || 0;
            const quantityUnit = commodity.quantity_unit || 'Quintal';
            const priceUnit = commodity.price_unit || 'Quintal';
            const quantityInKG = convertToKG(quantity, quantityUnit);
            const pricePerKG = price / convertToKG(1, priceUnit);
            return total + (quantityInKG * pricePerKG);
        }, 0);
    }

    const calculateContractValueFromInvoiceRows = rows => {
        if (!rows || rows.length === 0) return 0;
        return rows.reduce((total, item) => {
            const quantity = parseFloat(item.invoice_quantity) || 0;
            if (!quantity) return total;
            const price = parseFloat(item.price) || 0;
            const quantityUnit = item.quantity_unit || 'Quintal';
            const priceUnit = item.price_unit || 'Quintal';
            const quantityInKG = convertToKG(quantity, quantityUnit);
            const pricePerKG = price / convertToKG(1, priceUnit);
            return total + (quantityInKG * pricePerKG);
        }, 0);
    }

    useEffect(() => {
        setContractValue(calculateContractValueFromInvoiceRows(invoiceCommodityDetails));
    }, [invoiceCommodityDetails]);

    useEffect(() => {
        if (advancePaymentMethod === 'percentage') {
            setAdvanceAmount((contractValue * (parseFloat(advancePercentage) || 0)) / 100);
        } else if (advancePaymentMethod === 'amount') {
            setAdvancePercentage(contractValue > 0 ? ((parseFloat(advanceAmount) || 0) / contractValue) * 100 : 0);
        }
    }, [advancePaymentMethod, contractValue, advancePercentage, advanceAmount]);

    const handleToggleInvoiceCommodity = index => {
        setInvoiceCommodityDetails(prev => {
            const next = [...prev];
            next[index] = { ...next[index], selected: !next[index].selected };
            return next;
        });
    }

    const handleInvoiceCommodityQuantityChange = (index, value) => {
        setInvoiceCommodityDetails(prev => {
            const next = [...prev];
            next[index] = { ...next[index], invoice_quantity: value };
            return next;
        });
    }

    // Fetch initial data on mount
    useEffect(() => {
        dispatch(getAllPartiesRequest());
        dispatch(getAllEntitiesRequest());
        dispatch(getAllCommoditiesRequest());
        dispatch(getAllContractsRequest());
    }, [dispatch]);

    // Load latest 10 active contracts by default
    useEffect(() => {
        if (allContracts && allContracts.length > 0 && !hasSearched && !loading) {
            const activeContracts = allContracts
                .filter(contract => contract.status === 'active' || contract.status === 'Active')
                .slice(0, 10);

            if (activeContracts.length > 0 && !contracts.length) {
                dispatch({
                    type: 'sendNewInvoice/searchContractsSuccess',
                    payload: activeContracts
                });
            }
        }
    }, [allContracts, contracts.length, loading, hasSearched, dispatch]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            dispatch(resetSendNewInvoice());
            dispatch(resetSendInvoice());
        };
    }, [dispatch]);

    // Handle invoice send success/error
    useEffect(() => {
        if (invoiceSent) {
            handleCloseInvoiceModal();
            setAlertData({
                visible: true,
                title: 'Success',
                message: 'Invoice sent successfully!',
                type: 'success'
            });

            // Reset form fields
            setInvoiceDate('');
            setPaymentDueDate('');
            setUploadedImage(null);
            setSelectedContract(null);
            setInvoiceCommodityDetails([]);

            // Reset send invoice state
            dispatch(resetSendInvoice());

            // Refresh contracts list
            if (searchParams && Object.keys(searchParams).length > 0) {
                dispatch(searchContractsRequest(searchParams));
            }
        }

        if (invoiceError) {
            setAlertData({
                visible: true,
                title: 'Error',
                message: invoiceError,
                type: 'error'
            });
            dispatch(resetSendInvoice());
        }
    }, [invoiceSent, invoiceError, dispatch]);

    // Update seller and buyer options from parties and entities
    useEffect(() => {
        const options = [];

        // Add parties
        if (parties && parties.length > 0) {
            const partyOpts = parties.map(party => ({
                title: party.party_name || party.name,
                id: party.id
            }));
            options.push(...partyOpts);
        }

        // Add entities
        if (entities && entities.length > 0) {
            const entityOpts = entities.map(entity => ({
                title: entity.entity_name || entity.name,
                id: entity.id
            }));
            options.push(...entityOpts);
        }

        setSellerOptions(options);
        setBuyerOptions(options);
    }, [parties, entities]);

    // Update commodity options
    useEffect(() => {
        if (commodities && commodities.length > 0) {
            const opts = commodities.map(commodity => ({
                title: commodity.category_name || commodity.commodity_name || commodity.name,
                id: commodity.id
            }));
            setCommodityOptions(opts);
        } else {
            setCommodityOptions([]);
        }
    }, [commodities]);

    const handleClear = () => {
        setSellerName('');
        setBuyerName('');
        setCommodity('');
        setContractNo('');
        setFromDate('');
        setToDate('');
        setPrice('');
        setValidationError('');
        setTouched(false);
        dispatch(clearSearchResults());
    };

    // Validation: Check if at least one field is filled
    const validateForm = () => {
        const hasAtLeastOneField =
            sellerName ||
            buyerName ||
            commodity ||
            contractNo ||
            fromDate ||
            toDate ||
            price;

        if (!hasAtLeastOneField) {
            setValidationError('Please fill at least one field to search for contracts');
            setTouched(true);
            return false;
        }

        setValidationError('');
        return true;
    };

    const openSelectionModal = (type) => {
        setActiveSelection(type);
        setModalVisible(true);
    }

    const handleSelectOption = (item) => {
        if (activeSelection === 'seller') setSellerName(item.title);
        else if (activeSelection === 'buyer') setBuyerName(item.title);
        else if (activeSelection === 'commodity') setCommodity(item.title);

        setModalVisible(false);
        setActiveSelection('');
    }

    const getOptionsData = () => {
        if (activeSelection === 'seller') return sellerOptions;
        if (activeSelection === 'buyer') return buyerOptions;
        if (activeSelection === 'commodity') return commodityOptions;
        return [];
    }

    const getModalTitle = () => {
        if (activeSelection === 'seller') return "Select Seller";
        if (activeSelection === 'buyer') return "Select Buyer";
        if (activeSelection === 'commodity') return "Select Commodity";
        return "Select Option";
    }

    const handleSubmitSearch = () => {
        setTouched(true);

        // Validate form: at least one field must be filled
        if (!validateForm()) {
            return;
        }

        // Build search parameters object
        const params = {};

        if (sellerName) params.seller_name = sellerName;
        if (buyerName) params.buyer_name = buyerName;
        if (commodity) params.commodity = commodity;
        if (contractNo) params.contract_number = contractNo;
        if (fromDate) params.delivery_period_from = fromDate;
        if (toDate) params.delivery_period_to = toDate;
        if (price) params.price = price;

        // Save search params for later use
        setSearchParams(params);

        // Dispatch search action
        dispatch(searchContractsRequest(params));
    };

    const handleRefresh = () => {
        // Only refresh if at least one field is filled
        if (!validateForm()) {
            return;
        }

        setRefreshing(true);
        const searchParams = {};

        if (sellerName) searchParams.seller_name = sellerName;
        if (buyerName) searchParams.buyer_name = buyerName;
        if (commodity) searchParams.commodity = commodity;
        if (contractNo) searchParams.contract_number = contractNo;
        if (fromDate) searchParams.delivery_period_from = fromDate;
        if (toDate) searchParams.delivery_period_to = toDate;
        if (price) searchParams.price = price;

        dispatch(searchContractsRequest(searchParams));
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Date Picker Handlers
    const openDatePicker = (field) => {
        setActiveDateField(field);

        let currentDate = new Date();
        let dateString = '';

        if (field === 'from') dateString = fromDate;
        else if (field === 'to') dateString = toDate;
        else if (field === 'invoice') dateString = invoiceDate;
        else if (field === 'payment') dateString = paymentDueDate;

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

            if (activeDateField === 'from') setFromDate(formatted);
            else if (activeDateField === 'to') setToDate(formatted);
            else if (activeDateField === 'invoice') setInvoiceDate(formatted);
            else if (activeDateField === 'payment') setPaymentDueDate(formatted);
        } else {
            setShowDatePicker(false);
        }
    };

    const requestCameraPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CAMERA,
                    {
                        title: "Camera Permission",
                        message: "App needs access to your camera to capture document images.",
                        buttonNeutral: "Ask Me Later",
                        buttonNegative: "Cancel",
                        buttonPositive: "OK"
                    }
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } catch (err) {
                console.warn(err);
                return false;
            }
        }
        return true;
    };

    // Upload Handler
    const handleUpload = async (method) => {
        let options = {
            mediaType: 'photo',
            maxWidth: 1024,
            maxHeight: 1024,
            quality: 1,
        };

        setImagePickerModal(false);

        if (method === 'Camera') {
            const hasPermission = await requestCameraPermission();
            if (!hasPermission) return;

            launchCamera(options, (response) => {
                if (!response.didCancel && response.assets && response.assets.length > 0) {
                    setUploadedImage(response.assets[0].uri);
                }
            });
        } else {
            launchImageLibrary(options, (response) => {
                if (!response.didCancel && response.assets && response.assets.length > 0) {
                    setUploadedImage(response.assets[0].uri);
                }
            });
        }
    }

    const removeImage = () => {
        setUploadedImage(null);
    }


    // --- Invoice Modal Animation Logic ---
    const handleOpenInvoiceModal = (contract) => {
        setSelectedContract(contract);

        const commodities = getContractCommodities(contract);
        const calculatedValue = calculateContractValue(commodities);

        const invoiceRows = commodities.map((commodity, index) => {
            const availableQuantity = parseFloat(commodity.quantity) || 0;
            return {
                local_id: commodity.id || commodity.contract_commodity_detail_id || `${index}`,
                contract_commodity_detail_id: commodity.id || commodity.contract_commodity_detail_id,
                commodity_name: commodity.commodity_name || 'N/A',
                commodity_variety_name: commodity.commodity_variety_name || 'N/A',
                quantity_unit: commodity.quantity_unit || '',
                price_unit: commodity.price_unit || '',
                price: commodity.price || 0,
                available_quantity: availableQuantity,
                invoice_quantity: availableQuantity.toString(),
                selected: true,
            };
        });

        setInvoiceCommodityDetails(invoiceRows);
        setContractValue(calculatedValue);

        setAdvancePaymentMethod('percentage');
        setAdvancePercentage(20);
        setAdvanceAmount((calculatedValue * 20) / 100);

        setInvoiceModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    }

    const handleCloseInvoiceModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setInvoiceModalVisible(false);
        });
    }

    const handleSubmitInvoice = () => {
        // Validation
        if (!selectedContract) {
            alert('No contract selected');
            return;
        }

        const selectedCommodities = invoiceCommodityDetails
            .filter(item => item.selected)
            .map(item => ({
                contract_commodity_detail_id: item.contract_commodity_detail_id,
                quantity: parseFloat(item.invoice_quantity) || 0,
            }))
            .filter(item => item.contract_commodity_detail_id && item.quantity > 0);

        if (selectedCommodities.length === 0) {
            alert('Select at least one commodity and enter a valid quantity.');
            return;
        }

        const invoiceData = {
            contract_id: parseInt(selectedContract.id),
            invoice_type: 'Proforma Invoice',
            invoiceCommodityDetails: selectedCommodities,
            contract_value: parseFloat(contractValue),
            advance_payment_input_method: advancePaymentMethod,
            advance_percentage: parseFloat(Number(advancePercentage).toFixed(2)),
            advance_amount: parseFloat(Number(advanceAmount).toFixed(2)),
        };

        if (invoiceDate) invoiceData.invoice_date = invoiceDate;
        if (paymentDueDate) invoiceData.payment_due_date = paymentDueDate;
        if (uploadedImage) invoiceData.upload_invoice = uploadedImage;

        // Dispatch action to send invoice
        dispatch(sendInvoiceRequest(invoiceData));
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Send New Invoice'} />

            <ScrollView
                contentContainerStyle={{ paddingBottom: 30 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={[COLORS.primary]}
                        tintColor={COLORS.primary}
                    />
                }
            >
                <View style={GlobalStyleSheet.container}>

                    {/* Heading Title (Replacing Tabs) */}
                    <View style={{ marginBottom: 15, marginTop: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{
                                width: 40,
                                height: 40,
                                borderRadius: 20,
                                backgroundColor: COLORS.primaryLight,
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginRight: 12
                            }}>
                                <Feather name="search" size={20} color={COLORS.primary} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 2 }}>Send New Invoice</Text>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Search to find contracts</Text>
                            </View>
                        </View>
                    </View>

                    {/* Search Bar + Filter Button */}
                    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 15 }}>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8f9fa', borderWidth: 1, borderColor: '#e9ecef', borderRadius: 8, paddingHorizontal: 10, height: 42 }}>
                            <Feather name="search" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
                            <TextInput
                                style={{ flex: 1, ...FONTS.fontSm, color: '#374151', padding: 0 }}
                                placeholder="Search by contract no..."
                                placeholderTextColor="#9ca3af"
                                value={quickSearch}
                                onChangeText={(text) => {
                                    setQuickSearch(text);
                                    if (text.trim() !== '') {
                                        setHasSearched(true);
                                        const q = text.toLowerCase().trim();
                                        const localMatches = (allContracts || []).filter(item =>
                                            (item.contract_number || item.id || '').toString().toLowerCase().includes(q) ||
                                            (item.seller_name || item.seller || '').toLowerCase().includes(q) ||
                                            (item.buyer_name || item.buyer || '').toLowerCase().includes(q)
                                        );
                                        dispatch({
                                            type: 'sendNewInvoice/searchContractsSuccess',
                                            payload: localMatches
                                        });
                                    } else {
                                        setHasSearched(false);
                                        const activeContracts = (allContracts || [])
                                            .filter(contract => contract.status === 'active' || contract.status === 'Active')
                                            .slice(0, 10);
                                        dispatch({
                                            type: 'sendNewInvoice/searchContractsSuccess',
                                            payload: activeContracts
                                        });
                                    }
                                }}
                            />
                        </View>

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
                            <Feather name="sliders" size={14} color={showAdvanced ? COLORS.white : '#6b7280'} />
                            <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: showAdvanced ? COLORS.white : '#6b7280' }}>Filters</Text>
                            <Feather name={showAdvanced ? "chevron-up" : "chevron-down"} size={14} color={showAdvanced ? COLORS.white : '#6b7280'} />
                        </TouchableOpacity>
                    </View>

                    {/* Advanced Filter Component */}
                    {showAdvanced && (
                        <AdvanceFilter
                            visible={showAdvanced}
                            onSearch={(params) => {
                                setSearchParams(params);
                                setHasSearched(true);
                                let list = [...(allContracts || [])];
                                if (params.contract_number) {
                                    list = list.filter(item => (item.contract_number || '').toString().toLowerCase().includes(params.contract_number.toLowerCase()));
                                }
                                if (params.seller_name) {
                                    list = list.filter(item => (item.seller_name || item.seller || '').toLowerCase().includes(params.seller_name.toLowerCase()));
                                }
                                if (params.buyer_name) {
                                    list = list.filter(item => (item.buyer_name || item.buyer || '').toLowerCase().includes(params.buyer_name.toLowerCase()));
                                }
                                if (params.commodity) {
                                    list = list.filter(item => {
                                        const cmds = item.commodityDetails || item.commodity_details || [];
                                        const itemCommodity0 = (item.commodity_name || item.commodity || (cmds[0]?.commodity_name) || '').toLowerCase();
                                        return itemCommodity0.includes(params.commodity.toLowerCase()) || cmds.some(c => (c.commodity_name || '').toLowerCase().includes(params.commodity.toLowerCase()));
                                    });
                                }
                                dispatch({
                                    type: 'sendNewInvoice/searchContractsSuccess',
                                    payload: list
                                });
                            }}
                            onClear={() => {
                                setSearchParams({});
                                setHasSearched(false);
                                const activeContracts = (allContracts || [])
                                    .filter(contract => contract.status === 'active' || contract.status === 'Active')
                                    .slice(0, 10);
                                dispatch({
                                    type: 'sendNewInvoice/searchContractsSuccess',
                                    payload: activeContracts
                                });
                            }}
                        />
                    )}

                    {/* Result Table (List of Cards) */}
                    {loading && (
                        <View style={{ alignItems: 'center', paddingVertical: 30 }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Searching contracts...</Text>
                        </View>
                    )}

                    {error && (
                        <View style={{
                            ...GlobalStyleSheet.card,
                            padding: 20,
                            alignItems: 'center',
                            backgroundColor: '#FEE2E2',
                            borderLeftWidth: 4,
                            borderLeftColor: '#EF4444'
                        }}>
                            <Feather name="alert-circle" size={40} color="#EF4444" />
                            <Text style={{ ...FONTS.h6, color: '#EF4444', marginTop: 10 }}>Error</Text>
                            <Text style={{ ...FONTS.font, color: '#DC2626', marginTop: 5, textAlign: 'center' }}>{error}</Text>
                        </View>
                    )}

                    {!loading && !error && contracts.length === 0 && hasSearched && (
                        <View style={{
                            ...GlobalStyleSheet.card,
                            padding: 30,
                            alignItems: 'center',
                            marginTop: 20
                        }}>
                            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center', marginBottom: 15 }}>
                                <Feather name="search" size={28} color="#94a3b8" />
                            </View>
                            <Text style={{ ...FONTS.h5, color: COLORS.title }}>No Results Found</Text>
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 8, textAlign: 'center', maxWidth: 250 }}>
                                We couldn't find any contracts matching "{quickSearch}". Please check the contract number.
                            </Text>
                        </View>
                    )}

                    {!loading && contracts.length > 0 && (
                        <View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                <Text style={{ ...FONTS.h6, color: COLORS.title }}>Search Results ({contracts.length})</Text>
                                <TouchableOpacity onPress={handleRefresh} style={{ padding: 5 }}>
                                    <Feather name="refresh-cw" size={20} color={COLORS.primary} />
                                </TouchableOpacity>
                            </View>

                            {contracts.map((data, index) => (
                                <View
                                    key={data.id || index}
                                    style={{
                                        ...GlobalStyleSheet.card,
                                        padding: 15,
                                        marginBottom: 10,
                                        ...GlobalStyleSheet.shadow,
                                        borderRadius: 12,
                                    }}
                                >
                                    {/* Header: ID, Date/Status */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                                        <View style={{ flex: 1, marginRight: 10 }}>
                                            <Text numberOfLines={1} style={{ ...FONTS.h6, color: COLORS.primary }}>{data.contract_number || data.id}</Text>
                                            <Text numberOfLines={1} style={{ ...FONTS.fontXs, color: COLORS.text }}>
                                                {data.delivery_period_from && data.delivery_period_to
                                                    ? `${data.delivery_period_from.split('T')[0]} - ${data.delivery_period_to.split('T')[0]}`
                                                    : (data.deliveryPeriod ? data.deliveryPeriod.replace(/T\d{2}:\d{2}:\d{2}\.\d{3}Z/g, '') : 'N/A')}
                                            </Text>
                                        </View>
                                        <View style={{
                                            paddingHorizontal: 10, paddingVertical: 4, borderRadius: 15,
                                            backgroundColor: data.status === 'Active' ? '#E6F7ED' : '#FFF7E6',
                                            flexShrink: 0
                                        }}>
                                            <Text style={{ ...FONTS.fontXs, fontWeight: 'bold', color: data.status === 'Active' ? COLORS.success : '#FFB020' }}>
                                                {(data.status || 'Pending').toUpperCase()}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Row 1: Seller / Buyer */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Seller</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }} numberOfLines={1}>
                                                {data.seller_name || data.seller || 'N/A'}
                                            </Text>
                                        </View>
                                        <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Buyer</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }} numberOfLines={1}>
                                                {data.buyer_name || data.buyer || 'N/A'}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginVertical: 8 }} />

                                    {/* Row 2: Commodity / Vol / Price */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
                                        <View>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Commodity</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>
                                                {(() => {
                                                    const cmds = data.commodityDetails || data.commodity_details || [];
                                                    return cmds.map(c => c.commodity_name).join(', ') || data.commodity_name || data.commodity || 'N/A';
                                                })()}
                                            </Text>
                                        </View>
                                        <View>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Volume</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>
                                                {(() => {
                                                    const cmds = data.commodityDetails || data.commodity_details || [];
                                                    const totalQty = cmds.reduce((sum, c) => sum + (parseFloat(c.quantity) || 0), 0) || parseFloat(data.quantity) || 0;
                                                    const qtyUnit = cmds[0]?.quantity_unit || data.quantity_unit || 'MT';
                                                    return totalQty ? `${totalQty} ${qtyUnit}` : data.volume || 'N/A';
                                                })()}
                                            </Text>
                                        </View>
                                        <View style={{ alignItems: 'flex-end' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Price</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>
                                                {(() => {
                                                    const cmds = data.commodityDetails || data.commodity_details || [];
                                                    const firstCmd = cmds[0] || {};
                                                    const price = firstCmd.price || data.price;
                                                    const priceUnit = firstCmd.price_unit || data.price_unit || 'MT';
                                                    return price ? `₹${price}/${priceUnit}` : 'N/A';
                                                })()}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Action Buttons: View & Send */}
                                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 5 }}>
                                        {/* View Button */}
                                        <TouchableOpacity
                                            onPress={() => navigation.navigate('SendNewInvoiceDetails', { contractId: data.id })}
                                            style={{
                                                flex: 1,
                                                backgroundColor: COLORS.white,
                                                borderWidth: 1,
                                                borderColor: COLORS.borderColor,
                                                paddingVertical: 8,
                                                borderRadius: 8,
                                                alignItems: 'center',
                                                flexDirection: 'row',
                                                justifyContent: 'center',
                                                gap: 6
                                            }}
                                        >
                                            <Feather name="eye" size={16} color={COLORS.text} />
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.text }}>View</Text>
                                        </TouchableOpacity>

                                        {/* Send Button */}
                                        <TouchableOpacity
                                            onPress={() => handleOpenInvoiceModal(data)}
                                            style={{
                                                flex: 1,
                                                backgroundColor: COLORS.success,
                                                paddingVertical: 8,
                                                borderRadius: 8,
                                                alignItems: 'center',
                                                flexDirection: 'row',
                                                justifyContent: 'center',
                                                gap: 6
                                            }}
                                        >
                                            <Feather name="send" size={16} color={COLORS.white} />
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.white }}>Send</Text>
                                        </TouchableOpacity>
                                    </View>

                                </View>
                            ))}
                        </View>
                    )}

                </View>
            </ScrollView>

            {/* Selection Modal */}
            <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContainer}>
                            <View style={styles.modalHeader}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>{getModalTitle()}</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}><Feather name="x" size={24} color={COLORS.title} /></TouchableOpacity>
                            </View>
                            <FlatList
                                data={getOptionsData()}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity style={styles.modalItem} onPress={() => handleSelectOption(item)}>
                                        <Text style={{ ...FONTS.font, color: COLORS.text }}>{item.title}</Text>
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Invoice Creation Modal - SLIDE IN ANIMATION */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={invoiceModalVisible}
                onRequestClose={handleCloseInvoiceModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 20
                }}>
                    <TouchableWithoutFeedback onPress={handleCloseInvoiceModal}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>

                    <Animated.View style={{
                        width: '100%',
                        maxWidth: 400,
                        backgroundColor: COLORS.white,
                        borderRadius: 24,
                        padding: 25,
                        transform: [{ translateX: slideAnim }],
                        shadowColor: "#000",
                        shadowOffset: {
                            width: 0,
                            height: 10,
                        },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                        maxHeight: '90%'
                    }}>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* Modal Header */}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <View>
                                    <Text style={{ ...FONTS.h5, color: COLORS.title }}>Send New Invoice</Text>
                                    {selectedContract && <Text style={{ ...FONTS.font, color: COLORS.primary, marginTop: 4 }}>{selectedContract.contract_number || selectedContract.id}</Text>}
                                </View>
                                <TouchableOpacity onPress={handleCloseInvoiceModal} style={{ height: 36, width: 36, borderRadius: 18, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' }}>
                                    <Feather name="x" size={20} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>

                            {/* Divider */}
                            <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginBottom: 20 }} />

                            {/* Commodities List */}
                            <Text style={{ ...FONTS.h6, marginBottom: 12, color: COLORS.title, fontSize: 16 }}>Commodities</Text>
                            <View style={{ marginBottom: 15 }}>
                                {invoiceCommodityDetails.map((item, index) => {
                                    const qtyInKg = convertToKG(parseFloat(item.invoice_quantity) || 0, item.quantity_unit || 'Quintal');
                                    const pricePerKg = (parseFloat(item.price) || 0) / convertToKG(1, item.price_unit || 'Quintal');
                                    const lineValue = qtyInKg * pricePerKg;

                                    return (
                                        <View key={item.local_id} style={{ padding: 15, marginBottom: 12, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#f8fafc' }}>

                                            {/* Top Row: Name and Variety */}
                                            <View style={{ marginBottom: 10 }}>
                                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '700', fontSize: 15 }}>{item.commodity_name}</Text>
                                                {item.commodity_variety_name ? <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginTop: 2 }}>{item.commodity_variety_name}</Text> : null}
                                            </View>

                                            {/* Details Row */}
                                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 15 }}>
                                                <View style={{ backgroundColor: '#e2e8f0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#475569' }}>Avail Qty: <Text style={{ fontWeight: '700', color: COLORS.title }}>{item.available_quantity} {item.quantity_unit}</Text></Text>
                                                </View>
                                                <View style={{ backgroundColor: '#e2e8f0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: '#475569' }}>Price: <Text style={{ fontWeight: '700', color: COLORS.title }}>{item.price}/{item.price_unit}</Text></Text>
                                                </View>
                                            </View>

                                            {/* Input & Line Value */}
                                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#e2e8f0', paddingTop: 12 }}>
                                                <View style={{ flex: 1, marginRight: 15 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.textLight, marginBottom: 4 }}>Enter Invoice Qty ({item.quantity_unit})</Text>
                                                    <TextInput
                                                        style={{ borderWidth: 1, borderColor: COLORS.primary, borderRadius: 6, paddingVertical: 6, paddingHorizontal: 10, ...FONTS.fontSm, color: COLORS.title, width: '100%', backgroundColor: COLORS.white }}
                                                        keyboardType="numeric"
                                                        value={String(item.invoice_quantity || '')}
                                                        onChangeText={(val) => handleInvoiceCommodityQuantityChange(index, val)}
                                                    />
                                                </View>

                                                <View style={{ alignItems: 'flex-end', justifyContent: 'center', paddingTop: 10 }}>
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.textLight, marginBottom: 2 }}>Line Value</Text>
                                                    <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '700', fontSize: 16 }}>₹{lineValue.toFixed(2)}</Text>
                                                </View>
                                            </View>

                                        </View>
                                    );
                                })}
                            </View>

                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, padding: 10, backgroundColor: COLORS.primaryLight, borderRadius: 8 }}>
                                <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title }}>Contract Value</Text>
                                <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.primary }}>₹{contractValue.toFixed(2)}</Text>
                            </View>

                            <Text style={{ ...FONTS.h6, marginBottom: 12, color: COLORS.title, fontSize: 16 }}>Advance Payment Options</Text>
                            <View style={{ flexDirection: 'row', marginBottom: 15 }}>
                                <TouchableOpacity onPress={() => setAdvancePaymentMethod('percentage')} style={{ flexDirection: 'row', alignItems: 'center', marginRight: 20 }}>
                                    <View style={{ height: 18, width: 18, borderRadius: 9, borderWidth: 1, borderColor: advancePaymentMethod === 'percentage' ? COLORS.primary : COLORS.text, alignItems: 'center', justifyContent: 'center', marginRight: 8 }}>
                                        {advancePaymentMethod === 'percentage' && <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: COLORS.primary }} />}
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.text }}>Percentage (%)</Text>
                                </TouchableOpacity>

                                <TouchableOpacity onPress={() => setAdvancePaymentMethod('amount')} style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <View style={{ height: 18, width: 18, borderRadius: 9, borderWidth: 1, borderColor: advancePaymentMethod === 'amount' ? COLORS.primary : COLORS.text, alignItems: 'center', justifyContent: 'center', marginRight: 8 }}>
                                        {advancePaymentMethod === 'amount' && <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: COLORS.primary }} />}
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.text }}>Amount (₹)</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15 }}>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ ...GlobalStyleSheet.label, fontSize: 12 }}>Advance %</Text>
                                    <TextInput
                                        style={{ borderWidth: 1, borderColor: COLORS.borderColor, borderRadius: SIZES.radius, paddingHorizontal: 15, height: 48, ...FONTS.font, color: COLORS.title, backgroundColor: advancePaymentMethod === 'amount' ? COLORS.background : COLORS.white }}
                                        keyboardType="numeric"
                                        value={advancePercentage.toString()}
                                        onChangeText={(val) => { setAdvancePercentage(val); setAdvancePaymentMethod('percentage'); }}
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ ...GlobalStyleSheet.label, fontSize: 12 }}>Advance Amount (₹)</Text>
                                    <TextInput
                                        style={{ borderWidth: 1, borderColor: COLORS.borderColor, borderRadius: SIZES.radius, paddingHorizontal: 15, height: 48, ...FONTS.font, color: COLORS.title, backgroundColor: advancePaymentMethod === 'percentage' ? COLORS.background : COLORS.white }}
                                        keyboardType="numeric"
                                        value={advanceAmount.toString()}
                                        onChangeText={(val) => { setAdvanceAmount(val); setAdvancePaymentMethod('amount'); }}
                                    />
                                </View>
                            </View>

                            <View style={{ marginTop: 10 }}>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <TouchableOpacity onPress={() => openDatePicker('invoice')}>
                                        <View pointerEvents="none">
                                            <Text style={GlobalStyleSheet.label}>Invoice Date</Text>
                                            <CustomInput
                                                placeholder="YYYY-MM-DD"
                                                value={invoiceDate}
                                                icon={<Feather name="calendar" size={18} color={COLORS.text} />}
                                                editable={false}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <TouchableOpacity onPress={() => openDatePicker('payment')}>
                                        <View pointerEvents="none">
                                            <Text style={GlobalStyleSheet.label}>Payment Due Date</Text>
                                            <CustomInput
                                                placeholder="YYYY-MM-DD"
                                                value={paymentDueDate}
                                                icon={<Feather name="calendar" size={18} color={COLORS.text} />}
                                                editable={false}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                {/* UPLOAD SECTION */}
                                <View style={{ marginBottom: 25 }}>
                                    <Text style={{ ...GlobalStyleSheet.label, marginBottom: 8 }}>Upload Invoice</Text>
                                    <View style={{
                                        borderWidth: 1, borderColor: COLORS.borderColor, borderStyle: 'dashed', borderRadius: SIZES.radius,
                                        padding: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAFAFA'
                                    }}>
                                        {!uploadedImage ? (
                                            <TouchableOpacity onPress={() => setImagePickerModal(true)} style={{ alignItems: 'center' }}>
                                                <View style={{
                                                    height: 45, width: 45, borderRadius: 25, backgroundColor: COLORS.primaryLight,
                                                    alignItems: 'center', justifyContent: 'center', marginBottom: 8
                                                }}>
                                                    <Feather name="upload-cloud" size={20} color={COLORS.primary} />
                                                </View>
                                                <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600' }}>Click to Upload</Text>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginTop: 4 }}>JPG, PNG (max. 5MB)</Text>
                                            </TouchableOpacity>
                                        ) : (
                                            <View style={{ width: '100%', alignItems: 'center' }}>
                                                <View style={{ height: 150, width: '100%', borderRadius: 8, overflow: 'hidden', position: 'relative' }}>
                                                    <Image source={{ uri: uploadedImage }} style={{ height: '100%', width: '100%', resizeMode: 'cover' }} />
                                                    <TouchableOpacity
                                                        onPress={removeImage}
                                                        style={{
                                                            position: 'absolute',
                                                            top: 8,
                                                            right: 8,
                                                            height: 30,
                                                            width: 30,
                                                            borderRadius: 15,
                                                            backgroundColor: 'rgba(255,255,255,0.9)',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            shadowColor: '#000',
                                                            shadowOffset: { width: 0, height: 2 },
                                                            shadowOpacity: 0.2,
                                                            shadowRadius: 4,
                                                            elevation: 3,
                                                        }}
                                                    >
                                                        <Feather name="x" size={16} color="#ef4444" />
                                                    </TouchableOpacity>
                                                </View>
                                            </View>
                                        )}
                                    </View>
                                </View>

                                {/* Action Buttons */}
                                <View style={{ flexDirection: 'row', gap: 15 }}>
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        style={{
                                            flex: 1,
                                            backgroundColor: '#fee2e2',
                                            borderRadius: 14,
                                            paddingVertical: 14,
                                            alignItems: 'center',
                                            flexDirection: 'row',
                                            justifyContent: 'center',
                                            gap: 8,
                                        }}
                                        onPress={handleCloseInvoiceModal}
                                    >
                                        <Feather name="x-circle" size={18} color="#ef4444" />
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: '#ef4444', fontSize: 15 }}>Cancel</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        disabled={sendingInvoice}
                                        style={{
                                            flex: 1,
                                            backgroundColor: sendingInvoice ? COLORS.borderColor : COLORS.primary,
                                            borderRadius: 14,
                                            paddingVertical: 14,
                                            alignItems: 'center',
                                            flexDirection: 'row',
                                            justifyContent: 'center',
                                            gap: 8,
                                            shadowColor: COLORS.primary,
                                            shadowOffset: { width: 0, height: 4 },
                                            shadowOpacity: 0.3,
                                            shadowRadius: 5,
                                            elevation: 5,
                                        }}
                                        onPress={handleSubmitInvoice}
                                    >
                                        {sendingInvoice ? (
                                            <ActivityIndicator size="small" color={COLORS.white} />
                                        ) : (
                                            <>
                                                <Feather name="check" size={18} color={COLORS.white} />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Submit</Text>
                                            </>
                                        )}
                                    </TouchableOpacity>
                                </View>

                            </View>
                        </ScrollView>
                    </Animated.View>
                </View>
            </Modal>

            {/* Image Picker Action Modal */}
            <Modal visible={imagePickerModal} transparent animationType="fade" onRequestClose={() => setImagePickerModal(false)}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
                    <TouchableOpacity style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} onPress={() => setImagePickerModal(false)} />

                    <Animated.View style={{
                        backgroundColor: COLORS.white,
                        borderRadius: 20,
                        padding: 24,
                        width: '100%',
                        maxWidth: 340,
                        transform: [{ translateX: imagePickerAnim }],
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                    }}>
                        <View style={{ alignItems: 'center', marginBottom: 20 }}>
                            <View style={{ height: 60, width: 60, borderRadius: 30, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 15 }}>
                                <Feather name="upload-cloud" size={28} color={COLORS.primary} />
                            </View>
                            <Text style={{ ...FONTS.h5, color: COLORS.title }}>Upload Invoice</Text>
                            <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 5 }}>Select the source to upload your invoice document</Text>
                        </View>

                        <View style={{ gap: 12 }}>
                            <TouchableOpacity
                                onPress={() => handleUpload('Camera')}
                                style={{ flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 12, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0' }}
                            >
                                <View style={{ height: 40, width: 40, borderRadius: 20, backgroundColor: '#E0F5F1', alignItems: 'center', justifyContent: 'center', marginRight: 15 }}>
                                    <Feather name="camera" size={18} color="#00BA88" />
                                </View>
                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>Take a Photo</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => handleUpload('Gallery')}
                                style={{ flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 12, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0' }}
                            >
                                <View style={{ height: 40, width: 40, borderRadius: 20, backgroundColor: '#E6F2F7', alignItems: 'center', justifyContent: 'center', marginRight: 15 }}>
                                    <Feather name="image" size={18} color="#5388D8" />
                                </View>
                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>Choose from Gallery</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            onPress={() => setImagePickerModal(false)}
                            style={{
                                marginTop: 20,
                                paddingVertical: 12,
                                alignItems: 'center',
                                backgroundColor: '#F3F4F6',
                                borderRadius: 12
                            }}
                        >
                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '700', fontSize: 15 }}>Cancel</Text>
                        </TouchableOpacity>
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

            {/* Custom Alert */}
            <CustomAlert
                visible={alertData.visible}
                title={alertData.title}
                message={alertData.message}
                type={alertData.type}
                onConfirm={() => setAlertData({ ...alertData, visible: false })}
                onClose={() => setAlertData({ ...alertData, visible: false })}
            />

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    tab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: COLORS.primary,
    },
    tabText: {
        ...FONTS.font,
        ...FONTS.fontBold,
        color: COLORS.text,
    },
    activeTabText: {
        color: COLORS.title,
    },
    th: {
        ...FONTS.fontSm,
        ...FONTS.fontBold,
        color: COLORS.title,
        paddingHorizontal: 5,
    },
    td: {
        ...FONTS.fontSm,
        color: COLORS.text,
        paddingHorizontal: 5,
    },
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
        maxHeight: SIZES.height * 0.8,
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
        borderBottomColor: COLORS.borderColor
    }
});

export default SendNewInvoice;
