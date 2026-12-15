import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Modal,
    FlatList,
    ScrollView,
    StyleSheet,
    TouchableWithoutFeedback,
    Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../Input/CustomInput';
import Feather from 'react-native-vector-icons/Feather';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getAllPartiesRequest } from '../../store/slices/party/allParty/allPartySlice';
import { getAllEntitiesRequest } from '../../store/slices/entity/allEntity/allEntitySlice';
import { getAllCommoditiesRequest } from '../../store/slices/commodity/allCommodity/allCommoditySlice';

const AdvanceFilter = ({ visible, onClose, onSearch, onClear, showValidationError = true }) => {
    const dispatch = useDispatch();
    
    // Fetch data from Redux store
    const { parties } = useSelector((state) => state.allParty);
    const { entities } = useSelector((state) => state.allEntity);
    const { commodities } = useSelector((state) => state.allCommodity);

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

    // Validation State
    const [validationError, setValidationError] = useState('');
    const [touched, setTouched] = useState(false);

    // Modal State
    const [modalVisible, setModalVisible] = useState(false);
    const [activeSelection, setActiveSelection] = useState('');

    // Date Picker State
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [activeDateField, setActiveDateField] = useState('');
    const [pickerDate, setPickerDate] = useState(new Date());

    // Fetch dropdown data on mount
    useEffect(() => {
        dispatch(getAllPartiesRequest());
        dispatch(getAllEntitiesRequest());
        dispatch(getAllCommoditiesRequest());
    }, [dispatch]);

    // Update seller and buyer options when parties/entities change
    useEffect(() => {
        const options = [];
        
        // Add parties
        if (parties && Array.isArray(parties) && parties.length > 0) {
            const partyOpts = parties.map(party => ({
                title: party.party_name || party.name,
                id: party.id
            }));
            options.push(...partyOpts);
        }
        
        // Add entities
        if (entities && Array.isArray(entities) && entities.length > 0) {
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
        if (commodities && Array.isArray(commodities) && commodities.length > 0) {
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
        if (onClear) onClear();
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
    };

    const handleSelectOption = (item) => {
        if (activeSelection === 'seller') setSellerName(item.title);
        else if (activeSelection === 'buyer') setBuyerName(item.title);
        else if (activeSelection === 'commodity') setCommodity(item.title);

        setModalVisible(false);
        setActiveSelection('');
    };

    const getOptionsData = () => {
        if (activeSelection === 'seller') return sellerOptions;
        if (activeSelection === 'buyer') return buyerOptions;
        if (activeSelection === 'commodity') return commodityOptions;
        return [];
    };

    const getModalTitle = () => {
        if (activeSelection === 'seller') return 'Select Seller';
        if (activeSelection === 'buyer') return 'Select Buyer';
        if (activeSelection === 'commodity') return 'Select Commodity';
        return 'Select Option';
    };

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

        // Call parent onSearch callback
        if (onSearch) onSearch(params);
        if (onClose) onClose();
    };

    // Date Picker Handlers
    const openDatePicker = (field) => {
        setActiveDateField(field);

        let currentDate = new Date();
        let dateString = '';

        if (field === 'from') dateString = fromDate;
        else if (field === 'to') dateString = toDate;

        if (dateString) {
            try {
                currentDate = new Date(dateString);
            } catch (e) {
                currentDate = new Date();
            }
        }

        setPickerDate(currentDate);
        setShowDatePicker(true);
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setShowDatePicker(false);
            const dateStr = selectedDate.toISOString().split('T')[0];
            
            if (activeDateField === 'from') setFromDate(dateStr);
            else if (activeDateField === 'to') setToDate(dateStr);
        }
    };

    if (!visible) return null;

    return (
        <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20, padding: 15, borderRadius: 12, backgroundColor: COLORS.white }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '700' }}>Advanced Filters</Text>
                <TouchableOpacity onPress={onClear}>
                    <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: COLORS.danger }}>Clear All</Text>
                </TouchableOpacity>
            </View>
            <View style={{ paddingBottom: 10 }}>
                {/* Validation Error */}
            {showValidationError && touched && validationError && (
                <View style={{
                    backgroundColor: '#FEE2E2',
                    borderLeftWidth: 4,
                    borderLeftColor: '#EF4444',
                    padding: 12,
                    borderRadius: 8,
                    marginBottom: 15,
                    flexDirection: 'row',
                    alignItems: 'center'
                }}>
                    <Feather name="alert-circle" size={20} color="#EF4444" style={{ marginRight: 10 }} />
                    <Text style={{ ...FONTS.fontSm, color: '#DC2626', flex: 1 }}>{validationError}</Text>
                </View>
            )}

            {/* Parties Section */}
            <View style={{ backgroundColor: '#F0F9FF', padding: 12, borderRadius: 8, marginBottom: 15 }}>
                {/* Seller Dropdown */}
                <View style={GlobalStyleSheet.inputGroup}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                        <Feather name="user-minus" size={14} color="#0070BA" style={{ marginRight: 6 }} />
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.title }}>Seller</Text>
                    </View>
                    <TouchableOpacity onPress={() => openSelectionModal('seller')}>
                        <View pointerEvents="none">
                            <CustomInput placeholder="Select Seller..." value={sellerName} icon={<Feather name="chevron-down" size={20} color={COLORS.text} />} />
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Buyer Dropdown */}
                <View style={GlobalStyleSheet.inputGroup}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                        <Feather name="user-plus" size={14} color="#E91E63" style={{ marginRight: 6 }} />
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.title }}>Buyer</Text>
                    </View>
                    <TouchableOpacity onPress={() => openSelectionModal('buyer')}>
                        <View pointerEvents="none">
                            <CustomInput placeholder="Select Buyer..." value={buyerName} icon={<Feather name="chevron-down" size={20} color={COLORS.text} />} />
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Commodity Dropdown */}
                <View style={GlobalStyleSheet.inputGroup}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                        <Feather name="package" size={14} color="#FFB020" style={{ marginRight: 6 }} />
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.title }}>Commodity</Text>
                    </View>
                    <TouchableOpacity onPress={() => openSelectionModal('commodity')}>
                        <View pointerEvents="none">
                            <CustomInput placeholder="Select Commodity..." value={commodity} icon={<Feather name="chevron-down" size={20} color={COLORS.text} />} />
                        </View>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Contract Details Section */}
            <View style={{ backgroundColor: '#F8F9FA', padding: 12, borderRadius: 8, marginBottom: 15 }}>
                {/* Contract No (Text Input) */}
                <View style={GlobalStyleSheet.inputGroup}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                        <Feather name="file-text" size={14} color="#17A2B8" style={{ marginRight: 6 }} />
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.title }}>Contract No</Text>
                    </View>
                    <CustomInput placeholder="Enter Contract Number" value={contractNo} onChangeText={setContractNo} />
                </View>

                {/* From Date & To Date */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
                    <View style={{ width: '48%' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                            <Feather name="calendar" size={14} color={COLORS.success} style={{ marginRight: 6 }} />
                            <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.title }}>From Date</Text>
                        </View>
                        <TouchableOpacity onPress={() => openDatePicker('from')}>
                            <View pointerEvents="none">
                                <CustomInput
                                    placeholder="From Date"
                                    value={fromDate}
                                    icon={<Feather name="calendar" size={18} color={COLORS.text} />}
                                    editable={false}
                                />
                            </View>
                        </TouchableOpacity>
                    </View>
                    <View style={{ width: '48%' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                            <Feather name="calendar" size={14} color="#DC3545" style={{ marginRight: 6 }} />
                            <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.title }}>To Date</Text>
                        </View>
                        <TouchableOpacity onPress={() => openDatePicker('to')}>
                            <View pointerEvents="none">
                                <CustomInput
                                    placeholder="To Date"
                                    value={toDate}
                                    icon={<Feather name="calendar" size={18} color={COLORS.text} />}
                                    editable={false}
                                />
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Price (Text Input) */}
                <View style={GlobalStyleSheet.inputGroup}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                        <Feather name="dollar-sign" size={14} color={COLORS.success} style={{ marginRight: 6 }} />
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.title }}>Price</Text>
                    </View>
                    <CustomInput placeholder="Enter Price" value={price} onChangeText={setPrice} keyboardType="numeric" />
                </View>
            </View>

            {/* Buttons: Search & Clear */}
            <View style={{ flexDirection: 'row', gap: 15 }}>
                <TouchableOpacity
                    onPress={handleClear}
                    style={{
                        flex: 1,
                        paddingVertical: 10,
                        borderRadius: SIZES.radius,
                        borderWidth: 1,
                        borderColor: COLORS.primary,
                        alignItems: 'center',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        gap: 8
                    }}
                >
                    <Feather name="refresh-ccw" size={18} color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.primary }}>Clear</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={handleSubmitSearch}
                    style={{
                        flex: 1,
                        paddingVertical: 10,
                        borderRadius: SIZES.radius,
                        backgroundColor: COLORS.primary,
                        alignItems: 'center',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        gap: 8
                    }}
                >
                    <Feather name="search" size={18} color={COLORS.white} />
                    <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.white }}>Search</Text>
                </TouchableOpacity>
            </View>

            {/* Selection Modal */}
            <Modal visible={modalVisible} transparent animationType="fade">
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.modalContent}>
                                <View style={styles.modalHeader}>
                                    <Text style={styles.modalTitle}>{getModalTitle()}</Text>
                                    <TouchableOpacity onPress={() => setModalVisible(false)}>
                                        <Feather name="x" size={24} color={COLORS.title} />
                                    </TouchableOpacity>
                                </View>
                                <FlatList
                                    data={getOptionsData()}
                                    keyExtractor={(item, index) => index.toString()}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity onPress={() => handleSelectOption(item)} style={styles.modalItem}>
                                            <Text style={styles.modalItemText}>{item.title}</Text>
                                        </TouchableOpacity>
                                    )}
                                    ListEmptyComponent={
                                        <View style={{ padding: 20, alignItems: 'center' }}>
                                            <Text style={{ ...FONTS.font, color: COLORS.text }}>No options available</Text>
                                        </View>
                                    }
                                />
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Date Picker */}
            {showDatePicker && (
                <DateTimePicker
                    value={pickerDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                />
            )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '85%',
        maxHeight: '70%',
        backgroundColor: COLORS.white,
        borderRadius: 12,
        overflow: 'hidden',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    modalTitle: {
        ...FONTS.h6,
        color: COLORS.title,
    },
    modalItem: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    modalItemText: {
        ...FONTS.font,
        color: COLORS.text,
    },
});

export default AdvanceFilter;
