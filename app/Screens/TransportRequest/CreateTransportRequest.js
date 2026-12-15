import React, { useState, useEffect } from 'react';
import {
    ScrollView, Text, View, TouchableOpacity, TextInput,
    ActivityIndicator, Modal, Dimensions, Platform, StyleSheet,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { getTransportersRequest } from '../../store/slices/transporter/transporterSlice';
import axiosInstance from '../../services/api/axiosInstance';
import CustomAlert from '../../components/Modal/CustomAlert';
import DateTimePicker from '@react-native-community/datetimepicker';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import FeatherIcon from 'react-native-vector-icons/Feather';
import CustomButton from '../../components/CustomButton';

const { height } = Dimensions.get('window');

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmtQty = (v) => (parseFloat(v) || 0).toFixed(3);

// ─── Sub-components ───────────────────────────────────────────────────────────

const SectionHeader = ({ icon, title }) => (
    <View style={styles.sectionHeader}>
        <FeatherIcon name={icon} size={15} color={COLORS.primary} style={{ marginRight: 8 }} />
        <Text style={[FONTS.font, styles.sectionTitle]}>{title}</Text>
    </View>
);

const FieldLabel = ({ label, required }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
        <Text style={[FONTS.fontSm, { color: COLORS.label, fontWeight: '600' }]}>{label}</Text>
        {required && <Text style={{ color: COLORS.danger, marginLeft: 2 }}>*</Text>}
    </View>
);

const RadioButton = ({ label, selected, onSelect }) => (
    <TouchableOpacity
        activeOpacity={0.8}
        onPress={onSelect}
        style={{ flexDirection: 'row', alignItems: 'center', marginRight: 24 }}
    >
        <View style={[styles.radioOuter, { borderColor: selected ? COLORS.primary : COLORS.borderColor }]}>
            {selected && <View style={styles.radioInner} />}
        </View>
        <Text style={[FONTS.fontSm, { color: COLORS.title }]}>{label}</Text>
    </TouchableOpacity>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const CreateTransportRequest = ({ route, navigation }) => {
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();
    const { selectedContract } = route.params || {};

    const [isSubmitting, setIsSubmitting] = useState(false);

    // ── Form State ──
    const [origin, setOrigin] = useState(
        selectedContract?.original?.origin || selectedContract?.original?.loading_location || ''
    );
    const [destination, setDestination] = useState(
        selectedContract?.original?.destination || selectedContract?.original?.unloading_location || ''
    );
    const [loadingDate, setLoadingDate] = useState('');
    const [freightPayableBy, setFreightPayableBy] = useState('Consignor');
    const [notes, setNotes] = useState('');

    // ── Commodity Selection State ──
    // Each item: { commodity_detail_id, commodity_name, contract_quantity, quantity (user input), quantity_unit, ... }
    const [commodityRows, setCommodityRows] = useState([]);
    const [selectedIndices, setSelectedIndices] = useState(new Set());
    const [quantityErrors, setQuantityErrors] = useState({}); // idx -> error string

    // ── Balance Report State ──
    const [balanceReport, setBalanceReport] = useState(null);
    const [balanceLoading, setBalanceLoading] = useState(false);

    // ── Date Picker State ──
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [dateValue, setDateValue] = useState(new Date());

    // ── Transporter Selection State ──
    const [selectedTransporterIds, setSelectedTransporterIds] = useState([]);
    const [dropdownVisible, setDropdownVisible] = useState(false);
    const [transporterSearch, setTransporterSearch] = useState('');

    // ── Custom Alert State ──
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('info');
    const [alertOnConfirm, setAlertOnConfirm] = useState(null);

    // ── Validation Errors ──
    const [formErrors, setFormErrors] = useState({});

    const showAlert = (title, message, type = 'info', onConfirm = null) => {
        setAlertTitle(title);
        setAlertMessage(message);
        setAlertType(type);
        setAlertOnConfirm(() => onConfirm);
        setAlertVisible(true);
    };

    // Fetch Transporters
    const { transportersList, isFetchingTransporters } = useSelector(state => state.transporter);

    useEffect(() => {
        dispatch(getTransportersRequest());
    }, [dispatch]);

    // Build commodity rows from selected contract
    useEffect(() => {
        const rawList =
            selectedContract?.original?.commodityDetails ||
            selectedContract?.original?.commodity_details || [];

        const rows = rawList.map(c => ({
            commodity_detail_id: c.id || c.commodity_detail_id,
            commodity_name: c.commodity_name || 'N/A',
            contract_quantity: parseFloat(c.quantity) || 0,
            quantity: '',                           // user-input for request qty
            quantity_unit: c.quantity_unit || 'MT',
            commodity_category_id: c.commodity_id || c.commodity_category_id,
            commodity_subcategory_id: c.commodity_subcategory_id,
            commodity_variety_id: c.commodity_variety_id,
        }));

        setCommodityRows(rows);
        // Pre-select all rows
        setSelectedIndices(new Set(rows.map((_, i) => i)));

        // Fetch balance report for this contract
        if (selectedContract?.id) {
            fetchBalanceReport(selectedContract.id);
        }
    }, [selectedContract]);

    // Fetch balance report
    const fetchBalanceReport = async (contractId) => {
        try {
            setBalanceLoading(true);
            const res = await axiosInstance.get(`/contract-loading/balance/${contractId}`);
            setBalanceReport(res.data || null);
        } catch (e) {
            setBalanceReport(null);
        } finally {
            setBalanceLoading(false);
        }
    };

    // Get balance item for a commodity
    const getCommodityBalance = (catId, subId, varId) => {
        if (!balanceReport?.balance_report) return null;
        return balanceReport.balance_report.find(item =>
            item.commodity_category_id === parseInt(catId) &&
            item.commodity_subcategory_id === parseInt(subId) &&
            item.commodity_variety_id === parseInt(varId)
        );
    };

    const getPendingQty = (row) => {
        const bal = getCommodityBalance(
            row.commodity_category_id,
            row.commodity_subcategory_id,
            row.commodity_variety_id
        );
        return bal ? (parseFloat(bal.balance_quantity) || 0) : row.contract_quantity;
    };

    const getLoadedQty = (row) => {
        const bal = getCommodityBalance(
            row.commodity_category_id,
            row.commodity_subcategory_id,
            row.commodity_variety_id
        );
        return bal ? (parseFloat(bal.total_loaded) || 0) : 0;
    };

    // Compute total for selected rows
    const getTotalQty = () =>
        commodityRows.reduce((sum, row, i) => {
            if (selectedIndices.has(i)) return sum + (parseFloat(row.quantity) || 0);
            return sum;
        }, 0);

    // Toggle commodity selection
    const toggleIndex = (idx) => {
        setSelectedIndices(prev => {
            const next = new Set(prev);
            if (next.has(idx)) next.delete(idx);
            else next.add(idx);
            return next;
        });
    };

    const toggleAll = () => {
        if (selectedIndices.size === commodityRows.length) setSelectedIndices(new Set());
        else setSelectedIndices(new Set(commodityRows.map((_, i) => i)));
    };

    // Update quantity for a commodity row
    const updateQuantity = (idx, val) => {
        setCommodityRows(prev => {
            const next = [...prev];
            next[idx] = { ...next[idx], quantity: val };
            return next;
        });
        // Clear error for that row
        setQuantityErrors(prev => { const n = { ...prev }; delete n[idx]; return n; });
    };

    // Transporters
    const activeTransporters = (transportersList || []).filter(t => t.status === 'active' || !t.status);
    const filteredTransporters = activeTransporters.filter(t => {
        const q = transporterSearch.toLowerCase();
        return (t.company_name || t.name || '').toLowerCase().includes(q) ||
            (t.company_code || '').toLowerCase().includes(q);
    });

    const handleToggleTransporter = (id) => {
        if (selectedTransporterIds.includes(id)) {
            setSelectedTransporterIds(selectedTransporterIds.filter(x => x !== id));
        } else {
            if (selectedTransporterIds.length >= 5) {
                showAlert('Limit Reached', 'You can select a maximum of 5 transporters.', 'warning');
                return;
            }
            setSelectedTransporterIds([...selectedTransporterIds, id]);
        }
    };

    // Date picker
    const formatDateDisplay = (date) => {
        const d = new Date(date);
        return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
    };
    const formatDateAPI = (date) => {
        const d = new Date(date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            // Validate: not in past
            const today = new Date(); today.setHours(0, 0, 0, 0);
            if (selectedDate < today) {
                showAlert('Invalid Date', 'Loading date must be today or in the future.', 'warning');
                return;
            }
            setDateValue(selectedDate);
            setLoadingDate(selectedDate.toISOString());
            setFormErrors(prev => { const n = { ...prev }; delete n.loading_date; return n; });
        }
    };

    // Validate and Submit
    const handleCreateSubmit = () => {
        const errors = {};

        if (!origin.trim()) errors.origin = 'Origin is required';
        if (!destination.trim()) errors.destination = 'Destination is required';
        if (!loadingDate) errors.loading_date = 'Loading date is required';
        if (selectedTransporterIds.length === 0) errors.transporter_ids = 'Select at least 1 transporter';

        // Validate commodity selection
        const selectedCommodities = commodityRows.filter((_, i) => selectedIndices.has(i));
        if (selectedCommodities.length === 0) {
            errors.commodities = 'Select at least one commodity';
        }

        // Validate quantities for selected rows
        const qErrors = {};
        commodityRows.forEach((row, idx) => {
            if (!selectedIndices.has(idx)) return;
            const val = parseFloat(row.quantity);
            if (!row.quantity || isNaN(val) || val <= 0) {
                qErrors[idx] = 'Quantity is required';
            } else {
                const pending = getPendingQty(row);
                if (val > pending) {
                    qErrors[idx] = `Exceeds pending qty (${fmtQty(pending)})`;
                }
            }
        });

        setQuantityErrors(qErrors);
        if (Object.keys(qErrors).length > 0) errors.commodities = 'Fix quantity errors above';

        setFormErrors(errors);
        if (Object.keys(errors).length > 0) {
            const errorMessages = Object.values(errors).join('\n• ');
            showAlert('Validation Error', `Please fix the following fields:\n\n• ${errorMessages}`, 'warning');
            return;
        }

        // Build payload
        const validCommodities = commodityRows
            .filter((row, i) => selectedIndices.has(i) && parseFloat(row.quantity) > 0)
            .map(row => ({
                commodity_name: row.commodity_name,
                quantity: parseFloat(row.quantity),
                quantity_unit: row.quantity_unit,
            }));

        if (validCommodities.length === 0) {
            showAlert('No Commodities', 'Please enter at least one valid quantity.', 'warning');
            return;
        }

        const computedTotal = validCommodities.reduce((sum, c) => sum + c.quantity, 0);
        const quantityUnit = commodityRows[0]?.quantity_unit || 'MT';

        const payload = {
            contract_id: Number(selectedContract?.id),
            contract_number: selectedContract?.contractNumber || selectedContract?.original?.contract_number,
            commodity_details: validCommodities,
            total_quantity: computedTotal,
            quantity_unit: quantityUnit,
            origin: origin.trim(),
            destination: destination.trim(),
            loading_date: formatDateAPI(new Date(loadingDate)),
            freight_payable_by: freightPayableBy,
            transporter_ids: selectedTransporterIds,
            notes: notes.trim(),
        };

        setIsSubmitting(true);
        axiosInstance.post('/transport/request/create', payload)
            .then(res => {
                setIsSubmitting(false);
                const msg = res.data?.message || 'Transport request created successfully.';
                showAlert('Request Created!', msg, 'success', () => navigation.navigate('AllTransportRequest'));
            })
            .catch(err => {
                setIsSubmitting(false);
                const errMsg = err.response?.data?.message || err.message || 'Failed to create transport request.';
                showAlert('Error', errMsg, 'error');
            });
    };

    // ─── UI ───────────────────────────────────────────────────────────────────

    const allSelected = selectedIndices.size === commodityRows.length && commodityRows.length > 0;
    const someSelected = selectedIndices.size > 0 && !allSelected;
    const quantityUnit = commodityRows[0]?.quantity_unit || 'MT';

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon="back" title="Create Transport Request" />

            <View style={{ flex: 1 }}>
                <ScrollView
                    contentContainerStyle={{ padding: 15, paddingBottom: 20 }}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >

                    {/* ── Contract Info Banner ── */}
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, styles.card]}>
                        <SectionHeader icon="file-text" title="Contract Information" />
                        <View style={styles.infoBox}>
                            <View style={styles.infoRow}>
                                <Text style={[FONTS.fontSm, { color: COLORS.label }]}>Contract No.</Text>
                                <Text style={[FONTS.fontSm, { color: COLORS.primary, fontWeight: '700' }]}>
                                    {selectedContract?.contractNumber || selectedContract?.original?.contract_number || '—'}
                                </Text>
                            </View>
                            <View style={[styles.infoRow, { marginBottom: 0 }]}>
                                <Text style={[FONTS.fontSm, { color: COLORS.label }]}>Status</Text>
                                <View style={[styles.statusBadge, { backgroundColor: '#E0F5F1' }]}>
                                    <Text style={[FONTS.fontXs, { color: '#0ab39c', fontWeight: '700', textTransform: 'capitalize' }]}>
                                        {selectedContract?.status || 'Active'}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* ── Commodity Details Table ── */}
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, styles.card]}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <FeatherIcon name="package" size={15} color={COLORS.primary} style={{ marginRight: 8 }} />
                                <Text style={[FONTS.font, styles.sectionTitle]}>Commodity Details</Text>
                            </View>
                            {balanceLoading && (
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                    <Text style={[FONTS.fontXs, { color: COLORS.label }]}>Loading qty info...</Text>
                                </View>
                            )}
                        </View>

                        {/* Balance info banner */}
                        {balanceReport && (
                            <View style={styles.infoBanner}>
                                <FeatherIcon name="info" size={12} color={COLORS.info} />
                                <Text style={[FONTS.fontXs, { color: COLORS.info, flex: 1, marginLeft: 6 }]}>
                                    Showing available (pending) quantities. You can only request transport for quantities not yet transported.
                                </Text>
                            </View>
                        )}

                        {/* Error if no commodity selected */}
                        {formErrors.commodities && (
                            <Text style={[FONTS.fontXs, styles.fieldError, { marginBottom: 8 }]}>
                                {formErrors.commodities}
                            </Text>
                        )}

                        {/* ── Commodity Cards (responsive, no overflow) ── */}
                        {/* Select All row */}
                        <TouchableOpacity
                            onPress={toggleAll}
                            style={[styles.selectAllRow, allSelected && { backgroundColor: COLORS.primaryAlpha }]}
                        >
                            <View style={[styles.checkbox,
                            allSelected && { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
                            someSelected && { backgroundColor: COLORS.primary + '60', borderColor: COLORS.primary },
                            ]}>
                                {(allSelected || someSelected) && <FeatherIcon name="check" size={10} color={COLORS.white} />}
                            </View>
                            <Text style={[FONTS.fontSm, { color: COLORS.title, fontWeight: '600', marginLeft: 10, flex: 1 }]}>
                                {allSelected ? 'Deselect All' : 'Select All'}
                            </Text>
                            <Text style={[FONTS.fontXs, { color: COLORS.label }]}>
                                {selectedIndices.size}/{commodityRows.length} selected
                            </Text>
                        </TouchableOpacity>

                        {commodityRows.length === 0 ? (
                            <View style={{ padding: 20, alignItems: 'center' }}>
                                <FeatherIcon name="package" size={32} color={COLORS.label} style={{ opacity: 0.4, marginBottom: 8 }} />
                                <Text style={[FONTS.fontSm, { color: COLORS.label, opacity: 0.7 }]}>No commodity details found.</Text>
                            </View>
                        ) : (
                            commodityRows.map((row, idx) => {
                                const isSelected = selectedIndices.has(idx);
                                const pendingQty = getPendingQty(row);
                                const loadedQty = getLoadedQty(row);
                                const hasError = !!quantityErrors[idx];

                                return (
                                    <View
                                        key={idx}
                                        style={[
                                            styles.commodityCard,
                                            isSelected && { borderColor: COLORS.primary, backgroundColor: COLORS.primaryAlpha },
                                            idx > 0 && { marginTop: 8 },
                                        ]}
                                    >
                                        {/* Card Header: checkbox + name */}
                                        <TouchableOpacity
                                            onPress={() => toggleIndex(idx)}
                                            style={styles.commodityCardHeader}
                                            activeOpacity={0.7}
                                        >
                                            <View style={[styles.checkbox,
                                            isSelected && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }
                                            ]}>
                                                {isSelected && <FeatherIcon name="check" size={10} color={COLORS.white} />}
                                            </View>
                                            <Text style={[FONTS.fontSm, { color: COLORS.title, fontWeight: '700', flex: 1, marginLeft: 10 }]}>
                                                {row.commodity_name}
                                            </Text>
                                            {balanceReport && (
                                                <View style={styles.trackedBadge}>
                                                    <Text style={[FONTS.fontXs, { color: COLORS.info, fontSize: 9, fontWeight: '600' }]}>TRACKED</Text>
                                                </View>
                                            )}
                                        </TouchableOpacity>

                                        {/* 3 Qty stats in a row */}
                                        <View style={styles.commodityStats}>
                                            <View style={styles.statBox}>
                                                <Text style={[FONTS.fontXs, styles.statLabel]}>Total Qty</Text>
                                                <Text style={[FONTS.fontBold, styles.statValue, { color: COLORS.title }]}>
                                                    {fmtQty(row.contract_quantity)}
                                                </Text>
                                                <Text style={[FONTS.fontXs, styles.statUnit]}>{row.quantity_unit}</Text>
                                            </View>
                                            <View style={[styles.statBox, styles.statBoxMid]}>
                                                <Text style={[FONTS.fontXs, styles.statLabel]}>Loaded</Text>
                                                <Text style={[FONTS.fontBold, styles.statValue, { color: COLORS.danger }]}>
                                                    {fmtQty(loadedQty)}
                                                </Text>
                                                <Text style={[FONTS.fontXs, styles.statUnit]}>{row.quantity_unit}</Text>
                                            </View>
                                            <View style={styles.statBox}>
                                                <Text style={[FONTS.fontXs, styles.statLabel]}>Pending</Text>
                                                <View style={styles.pendingBadge}>
                                                    <Text style={[FONTS.fontBold, { color: COLORS.warning, fontSize: 11 }]}>
                                                        {fmtQty(pendingQty)}
                                                    </Text>
                                                </View>
                                                <Text style={[FONTS.fontXs, styles.statUnit]}>{row.quantity_unit}</Text>
                                            </View>
                                        </View>

                                        {/* Request Qty Input */}
                                        <View style={styles.commodityQtyRow}>
                                            <Text style={[FONTS.fontXs, { color: COLORS.label, fontWeight: '600', flex: 1 }]}>
                                                Request Qty <Text style={{ color: COLORS.danger }}>*</Text>
                                            </Text>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                                <TextInput
                                                    style={[
                                                        styles.qtyInput,
                                                        !isSelected && { backgroundColor: COLORS.grayBackground, color: COLORS.label },
                                                        hasError && { borderColor: COLORS.danger },
                                                    ]}
                                                    value={row.quantity}
                                                    onChangeText={(v) => updateQuantity(idx, v)}
                                                    placeholder="Enter qty"
                                                    placeholderTextColor={COLORS.label}
                                                    keyboardType="decimal-pad"
                                                    editable={isSelected}
                                                    maxLength={12}
                                                />
                                                <Text style={[FONTS.fontXs, { color: COLORS.label, minWidth: 30 }]}>{row.quantity_unit}</Text>
                                            </View>
                                        </View>
                                        {hasError && (
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4, paddingHorizontal: 12, paddingBottom: 8 }}>
                                                <FeatherIcon name="alert-circle" size={11} color={COLORS.danger} />
                                                <Text style={[FONTS.fontXs, { color: COLORS.danger, fontSize: 11 }]}>
                                                    {quantityErrors[idx]}
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                );
                            })
                        )}

                        {/* Total footer */}
                        <View style={styles.tableFooter}>
                            <Text style={[FONTS.fontSm, { color: COLORS.title, fontWeight: '700', flex: 1 }]}>
                                Total Selected
                            </Text>
                            <Text style={[FONTS.fontBold, { color: COLORS.primary, fontSize: 13 }]}>
                                {fmtQty(getTotalQty())} {quantityUnit}
                            </Text>
                        </View>

                        {selectedIndices.size === 0 && (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 }}>
                                <FeatherIcon name="alert-circle" size={12} color={COLORS.danger} />
                                <Text style={[FONTS.fontXs, styles.fieldError]}>
                                    Please select at least one commodity
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* ── Location Fields ── */}
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, styles.card]}>
                        <SectionHeader icon="map-pin" title="Location Details" />

                        <View style={styles.fieldRow}>
                            <View style={{ flex: 1, marginRight: 8 }}>
                                <FieldLabel label="Origin" required />
                                <TextInput
                                    style={[styles.input, formErrors.origin && styles.inputError]}
                                    placeholder="Enter origin location"
                                    placeholderTextColor={COLORS.label}
                                    value={origin}
                                    onChangeText={(v) => { setOrigin(v); setFormErrors(p => { const n = { ...p }; delete n.origin; return n; }); }}
                                />
                                {formErrors.origin && <Text style={styles.fieldError}>{formErrors.origin}</Text>}
                            </View>
                            <View style={{ flex: 1, marginLeft: 8 }}>
                                <FieldLabel label="Destination" required />
                                <TextInput
                                    style={[styles.input, formErrors.destination && styles.inputError]}
                                    placeholder="Enter destination"
                                    placeholderTextColor={COLORS.label}
                                    value={destination}
                                    onChangeText={(v) => { setDestination(v); setFormErrors(p => { const n = { ...p }; delete n.destination; return n; }); }}
                                />
                                {formErrors.destination && <Text style={styles.fieldError}>{formErrors.destination}</Text>}
                            </View>
                        </View>
                    </View>

                    {/* ── Loading Date & Freight ── */}
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, styles.card]}>
                        <SectionHeader icon="calendar" title="Shipment Details" />

                        <View>
                            {/* Loading Date */}
                            <View style={{ marginBottom: 15 }}>
                                <FieldLabel label="Loading Date" required />
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={() => setShowDatePicker(true)}
                                    style={[styles.input, styles.dateTrigger, formErrors.loading_date && styles.inputError]}
                                >
                                    <Text style={[FONTS.fontSm, { color: loadingDate ? COLORS.title : COLORS.label, flex: 1 }]}>
                                        {loadingDate ? formatDateDisplay(new Date(loadingDate)) : 'Select date...'}
                                    </Text>
                                    <FeatherIcon name="calendar" size={16} color={COLORS.label} />
                                </TouchableOpacity>
                                {formErrors.loading_date && <Text style={styles.fieldError}>{formErrors.loading_date}</Text>}
                            </View>

                            {/* Freight Payable By */}
                            <View>
                                <FieldLabel label="Freight Payable By" required />
                                <View style={{ flexDirection: 'row', alignItems: 'center', height: SIZES.font * 3.2 + 4 }}>
                                    <RadioButton
                                        label="Consignor"
                                        selected={freightPayableBy === 'Consignor'}
                                        onSelect={() => setFreightPayableBy('Consignor')}
                                    />
                                    <RadioButton
                                        label="Consignee"
                                        selected={freightPayableBy === 'Consignee'}
                                        onSelect={() => setFreightPayableBy('Consignee')}
                                    />
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* ── Transporter Selection ── */}
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, styles.card]}>
                        <SectionHeader icon="truck" title="Select Transporters" />
                        <Text style={[FONTS.fontXs, { color: COLORS.label, marginTop: -4, marginBottom: 10 }]}>
                            Select up to 5 transporters to receive this request
                        </Text>

                        {isFetchingTransporters ? (
                            /* Loading state */
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 }}>
                                <ActivityIndicator size="small" color={COLORS.primary} />
                                <Text style={[FONTS.fontSm, { color: COLORS.label }]}>Loading transporters...</Text>
                            </View>
                        ) : (
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => setDropdownVisible(true)}
                                style={[
                                    styles.multiSelectTrigger,
                                    formErrors.transporter_ids && { borderColor: COLORS.danger }
                                ]}
                            >
                                <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                                    {selectedTransporterIds.length > 0 ? (
                                        selectedTransporterIds.map(id => {
                                            const tr = transportersList?.find(t => t.id === id);
                                            return (
                                                <View key={id} style={styles.selectedTag}>
                                                    <Text style={[FONTS.fontXs, { color: COLORS.primary, fontWeight: '600' }]}>
                                                        {tr?.company_name || tr?.name || `ID: ${id}`}
                                                    </Text>
                                                    <TouchableOpacity onPress={() => handleToggleTransporter(id)}>
                                                        <FeatherIcon name="x" size={12} color={COLORS.primary} />
                                                    </TouchableOpacity>
                                                </View>
                                            );
                                        })
                                    ) : (
                                        <Text style={[FONTS.fontSm, { color: COLORS.label }]}>Select transporters...</Text>
                                    )}
                                </View>
                                <FeatherIcon name="chevron-down" size={18} color={COLORS.label} />
                            </TouchableOpacity>
                        )}

                        {selectedTransporterIds.length > 0 && (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 }}>
                                <FeatherIcon name="info" size={11} color={COLORS.info} />
                                <Text style={[FONTS.fontXs, { color: COLORS.info }]}>
                                    {selectedTransporterIds.length} transporter(s) selected
                                </Text>
                            </View>
                        )}
                        {formErrors.transporter_ids && <Text style={styles.fieldError}>{formErrors.transporter_ids}</Text>}
                    </View>

                    {/* ── Notes ── */}
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, styles.card]}>
                        <SectionHeader icon="edit-3" title="Notes" />
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Add any additional notes or requirements..."
                            placeholderTextColor={COLORS.label}
                            value={notes}
                            onChangeText={setNotes}
                            multiline
                            textAlignVertical="top"
                        />
                    </View>

                </ScrollView>

                {/* ── Footer Buttons ── */}
                <View style={styles.footer}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={styles.btnCancel}
                    >
                        <FeatherIcon name="x" size={16} color={COLORS.title} />
                        <Text style={[FONTS.fontSm, { color: COLORS.title, fontWeight: '700' }]}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={handleCreateSubmit}
                        disabled={isSubmitting}
                        style={[styles.btnSubmit, isSubmitting && { opacity: 0.7 }]}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator size="small" color={COLORS.white} />
                        ) : (
                            <>
                                <FeatherIcon name="check" size={16} color={COLORS.white} />
                                <Text style={[FONTS.fontSm, { color: COLORS.white, fontWeight: '700' }]}>Create Request</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </View>

            {/* ── Transporter Bottom Sheet ── */}
            <Modal
                visible={dropdownVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setDropdownVisible(false)}
            >
                <View style={styles.sheetBackdrop}>
                    <View style={styles.sheet}>
                        {/* Sheet Header */}
                        <View style={styles.sheetHeader}>
                            <Text style={[FONTS.h6, { color: COLORS.title }]}>Select Transporters (Max 5)</Text>
                            <TouchableOpacity onPress={() => setDropdownVisible(false)}>
                                <FeatherIcon name="x" size={22} color={COLORS.title} />
                            </TouchableOpacity>
                        </View>
                        {/* Search */}
                        <View style={styles.sheetSearch}>
                            <FeatherIcon name="search" size={16} color={COLORS.label} />
                            <TextInput
                                style={[FONTS.fontSm, { flex: 1, color: COLORS.title, padding: 0, marginLeft: 8 }]}
                                placeholder="Search by name or code..."
                                placeholderTextColor={COLORS.label}
                                value={transporterSearch}
                                onChangeText={setTransporterSearch}
                            />
                            {transporterSearch.length > 0 && (
                                <TouchableOpacity onPress={() => setTransporterSearch('')}>
                                    <FeatherIcon name="x-circle" size={15} color={COLORS.label} />
                                </TouchableOpacity>
                            )}
                        </View>
                        {/* List */}
                        <ScrollView contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 10 }}>
                            {isFetchingTransporters ? (
                                <ActivityIndicator size="large" color={COLORS.primary} style={{ marginVertical: 30 }} />
                            ) : filteredTransporters.length === 0 ? (
                                <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                                    <FeatherIcon name="info" size={32} color={COLORS.label} style={{ opacity: 0.4, marginBottom: 8 }} />
                                    <Text style={[FONTS.font, { color: COLORS.label, opacity: 0.6 }]}>No active transporters found</Text>
                                </View>
                            ) : (
                                filteredTransporters.map(transporter => {
                                    const isSelected = selectedTransporterIds.includes(transporter.id);
                                    return (
                                        <TouchableOpacity
                                            key={transporter.id}
                                            activeOpacity={0.7}
                                            onPress={() => handleToggleTransporter(transporter.id)}
                                            style={[
                                                styles.transporterRow,
                                                isSelected && { backgroundColor: COLORS.primaryAlpha },
                                            ]}
                                        >
                                            <View style={{ flex: 1, marginRight: 10 }}>
                                                <Text style={[FONTS.fontSm, { color: COLORS.title, fontWeight: '600' }]}>
                                                    {transporter.company_name || transporter.name || 'N/A'}
                                                </Text>
                                                <Text style={[FONTS.fontXs, { color: COLORS.label, marginTop: 2 }]}>
                                                    Code: {transporter.company_code || transporter.id || 'N/A'}
                                                </Text>
                                            </View>
                                            <View style={[styles.checkbox,
                                            isSelected && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }
                                            ]}>
                                                {isSelected && <FeatherIcon name="check" size={12} color={COLORS.white} />}
                                            </View>
                                        </TouchableOpacity>
                                    );
                                })
                            )}
                        </ScrollView>
                        {/* Done button */}
                        <View style={[styles.sheetFooter, { paddingBottom: (insets?.bottom || 0) + 16 }]}>
                            <CustomButton
                                onPress={() => setDropdownVisible(false)}
                                title={`Done (${selectedTransporterIds.length})`}
                                style={styles.btnSubmit}
                            />
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Native Date Picker */}
            {showDatePicker && (
                <DateTimePicker
                    value={dateValue}
                    mode="date"
                    display="default"
                    minimumDate={new Date()}
                    onChange={onDateChange}
                />
            )}

            {/* Custom Alert */}
            <CustomAlert
                visible={alertVisible}
                title={alertTitle}
                message={alertMessage}
                type={alertType}
                confirmText="OK"
                onConfirm={() => {
                    setAlertVisible(false);
                    if (alertOnConfirm) alertOnConfirm();
                }}
                onCancel={() => setAlertVisible(false)}
            />
        </SafeAreaView>
    );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    card: {
        borderRadius: SIZES.radius,
        marginBottom: 12,
        paddingHorizontal: 15,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        backgroundColor: COLORS.white,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    sectionTitle: {
        color: COLORS.title,
        fontWeight: '700',
        fontSize: 14,
    },

    // Contract Info
    infoBox: {
        backgroundColor: COLORS.grayBackground,
        borderRadius: SIZES.radius_sm,
        padding: 12,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    statusBadge: {
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 3,
    },

    // Commodity Table
    // Commodity Cards (responsive layout)
    selectAllRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.grayBackground,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: SIZES.radius_sm,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 10,
    },
    commodityCard: {
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: SIZES.radius_sm,
        backgroundColor: COLORS.white,
        overflow: 'hidden',
    },
    commodityCardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
        backgroundColor: COLORS.grayBackground,
    },
    trackedBadge: {
        backgroundColor: COLORS.blueAlertBg,
        borderRadius: 4,
        paddingHorizontal: 5,
        paddingVertical: 2,
    },
    commodityStats: {
        flexDirection: 'row',
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 0,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    statBox: {
        flex: 1,
        alignItems: 'center',
        gap: 3,
    },
    statBoxMid: {
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderColor: COLORS.borderColor,
    },
    statLabel: {
        color: COLORS.label,
        fontSize: 9,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    statValue: {
        fontSize: 13,
        fontWeight: '700',
    },
    statUnit: {
        color: COLORS.label,
        fontSize: 9,
    },
    commodityQtyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    tableFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.grayBackground,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: SIZES.radius_sm,
        marginTop: 10,
    },
    checkbox: {
        width: 18,
        height: 18,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: COLORS.borderColor,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        flexShrink: 0,
    },
    pendingBadge: {
        backgroundColor: COLORS.orangeBg,
        borderRadius: 8,
        paddingHorizontal: 6,
        paddingVertical: 3,
        alignItems: 'center',
    },
    qtyInput: {
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: SIZES.radius_sm,
        paddingHorizontal: 10,
        paddingVertical: 7,
        backgroundColor: COLORS.white,
        ...FONTS.fontSm,
        color: COLORS.title,
        minWidth: 90,
    },
    // Empty transporter banner
    emptyTransporterBanner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: COLORS.orangeBg,
        borderRadius: SIZES.radius_sm,
        padding: 10,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: COLORS.warning + '40',
    },

    // Fields
    fieldRow: {
        flexDirection: 'row',
    },
    input: {
        height: 44,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: SIZES.radius_sm,
        paddingHorizontal: 12,
        backgroundColor: COLORS.input,
        ...FONTS.fontSm,
        color: COLORS.title,
    },
    inputError: {
        borderColor: COLORS.danger,
    },
    dateTrigger: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    textArea: {
        height: 90,
        paddingTop: 10,
    },
    fieldError: {
        ...FONTS.fontXs,
        color: COLORS.danger,
        marginTop: 3,
        fontSize: 11,
    },
    infoBanner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: COLORS.blueAlertBg,
        borderRadius: SIZES.radius_sm,
        padding: 10,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: COLORS.info + '30',
    },

    // Radio
    radioOuter: {
        height: 18,
        width: 18,
        borderRadius: 9,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 6,
    },
    radioInner: {
        height: 8,
        width: 8,
        borderRadius: 4,
        backgroundColor: COLORS.primary,
    },

    // Multi-select trigger
    multiSelectTrigger: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: SIZES.radius_sm,
        paddingHorizontal: 12,
        minHeight: 48,
        paddingVertical: 8,
        backgroundColor: COLORS.input,
        gap: 6,
    },
    selectedTag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: COLORS.primaryAlpha,
        paddingHorizontal: 9,
        paddingVertical: 3,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.primary + '40',
    },

    // Transporter Bottom Sheet
    sheetBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: height * 0.75,
    },
    sheetHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 18,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    sheetSearch: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.grayBackground,
        borderRadius: SIZES.radius_sm,
        paddingHorizontal: 12,
        height: 44,
        margin: 15,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
    },
    transporterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColorLight,
        borderRadius: SIZES.radius_sm,
    },
    sheetFooter: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderColorLight,
    },

    // Footer Buttons
    footer: {
        flexDirection: 'row',
        padding: 15,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderColor,
        backgroundColor: COLORS.white,
        gap: 12,
    },
    btnCancel: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: COLORS.input,
        paddingVertical: 13,
        borderRadius: SIZES.radius_sm,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
    },
    btnSubmit: {
        flex: 2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: COLORS.primary,
        paddingVertical: 13,
        borderRadius: SIZES.radius_sm,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 4,
    },
});

export default CreateTransportRequest;
