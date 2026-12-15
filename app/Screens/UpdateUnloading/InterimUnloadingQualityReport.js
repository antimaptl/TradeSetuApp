import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, Modal, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS } from '../../constants/theme';
import CustomButton from '../../components/CustomButton';
import Icon from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ImagePicker from 'react-native-image-crop-picker';
import { useDispatch, useSelector } from 'react-redux';
import {
    addInterimReportRequest,
    resetUnloadingState,
    setSelectedLoadingRecord,
    searchLoadingRecordsRequest,
    fetchAllUnloadingsRequest
} from '../../store/slices/LoadingAndUnloading/Unloading/unloadingSlice';
import { fetchContractLoadingsRequest } from '../../store/slices/LoadingAndUnloading/loadingSlice';
import CustomAlert from '../../components/Modal/CustomAlert';
import { getContractMyRoleRequest, resetContractDetails } from '../../store/slices/contract/contractDetails/contractDetailsSlice';


const getDocumentPath = (record, key) => {
    if (!record) return null;
    const camelKey = key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
    return record[key] ||
        record[`${key}_document`] ||
        record[`${key}_url`] ||
        record[camelKey] ||
        record[`${camelKey}Document`] ||
        record[`${camelKey}Url`];
};

const InterimUnloadingQualityReport = ({ navigation, route }) => {
    const { contract } = route.params || {};
    const dispatch = useDispatch();

    const {
        submitLoading,
        success,
        error,
        message,
        searchLoading,
        searchResults,
        selectedLoadingRecord,
        currentUnloading,
        allUnloadings = []
    } = useSelector((state) => state.unloading);

    const { contractLoadings = [], isFetchingLoadings } = useSelector((state) => state.loadingAndUnloading);
    const { myRole, myRoleLoading, myRoleError } = useSelector((state) => state.contractDetails);

    const [truckNumber, setTruckNumber] = useState(contract?.contractLoading?.truck_no || ''); // Pre-fill if available
    const [showSuggestions, setShowSuggestions] = useState(true);
    const [showPostSubmit, setShowPostSubmit] = useState(false);
    const [detailsRecord, setDetailsRecord] = useState(null);
    const [expandedContracts, setExpandedContracts] = useState({});
    const [remarks, setRemarks] = useState('');
    const [pendingRecord, setPendingRecord] = useState(null);

    const [documents, setDocuments] = useState({
        interimReport: [],
    });

    const [modalVisible, setModalVisible] = useState(false);
    const [modalSuccess, setModalSuccess] = useState(false);
    const [modalMessage, setModalMessage] = useState('');

    useEffect(() => {
        dispatch(fetchContractLoadingsRequest());
        dispatch(fetchAllUnloadingsRequest());
    }, [dispatch]);

    useEffect(() => {
        if (success) {
            setModalSuccess(true);
            setModalMessage(message || "Interim Report Submitted Successfully");
            setModalVisible(true);
        }
        if (error) {
            setModalSuccess(false);
            const errStr = typeof error === 'string' ? error : (error.message || error.error || JSON.stringify(error));
            setModalMessage(errStr);
            setModalVisible(true);
        }
    }, [success, error, message]);

    const handleCloseModal = () => {
        setModalVisible(false);
        dispatch(resetUnloadingState());
        dispatch(resetContractDetails());
        if (modalSuccess) {
            navigation.goBack();
        }
    };

    useEffect(() => {
        if (pendingRecord && !myRoleLoading) {
            if (myRole) {
                if (myRole.permissions?.can_create_unloading) {
                    dispatch(setSelectedLoadingRecord(pendingRecord));
                    setTruckNumber(pendingRecord.truck_no);
                    setShowSuggestions(false);
                } else {
                    setModalSuccess(false);
                    setModalMessage(myRole.message || "Your company does not have access to perform this action on this contract");
                    setModalVisible(true);
                }
                setPendingRecord(null);
            } else if (myRoleError) {
                setModalSuccess(false);
                setModalMessage(myRoleError || "Failed to verify contract permissions");
                setModalVisible(true);
                setPendingRecord(null);
            }
        }
    }, [myRole, myRoleLoading, myRoleError, pendingRecord]);

    // Resolve dynamic unloading ID
    const unloadingId = useMemo(() => {
        if (contract?.id) return contract.id;
        if (currentUnloading?.id) return currentUnloading.id;

        if (selectedLoadingRecord) {
            if (selectedLoadingRecord.contract_loading_id) {
                return selectedLoadingRecord.id;
            }
            const matchingUnloading = allUnloadings.find(
                u => u.contract_loading_id === selectedLoadingRecord.id
            );
            if (matchingUnloading) {
                return matchingUnloading.id;
            }
            return selectedLoadingRecord.id; // fallback
        }
        return null;
    }, [contract, currentUnloading, selectedLoadingRecord, allUnloadings]);

    // displayedSuggestions hook
    const displayedSuggestions = useMemo(() => {
        const query = truckNumber.trim().toLowerCase();
        if (!query) {
            return contractLoadings;
        }
        const localFiltered = contractLoadings.filter(record =>
            (record.truck_no || '').toLowerCase().includes(query) ||
            (record.contract_number || record.contract_no || '').toLowerCase().includes(query)
        );
        if (localFiltered.length > 0) {
            return localFiltered;
        }
        return searchResults || [];
    }, [contractLoadings, truckNumber, searchResults]);

    // stats hook
    const stats = useMemo(() => {
        const totalLoadings = contractLoadings.length;
        const uniqueTrucks = new Set(contractLoadings.map(l => (l.truck_no || '').trim().toLowerCase()).filter(Boolean)).size;

        let totalQty = 0;
        contractLoadings.forEach(l => {
            const qty = parseFloat(l.loaded_quantity || l.quantity || 0);
            if (!isNaN(qty)) {
                totalQty += qty;
            }
        });

        const todayStr = new Date().toISOString().split('T')[0];
        const todayLoadings = contractLoadings.filter(l => {
            const lDate = l.date_of_loading || l.created_at || l.createdAt;
            return lDate && lDate.startsWith(todayStr);
        }).length;

        return {
            totalLoadings,
            uniqueTrucks,
            totalQty: totalQty.toFixed(2),
            todayLoadings
        };
    }, [contractLoadings]);

    // groupedSuggestions hook
    const groupedSuggestions = useMemo(() => {
        const baseList = displayedSuggestions || [];
        const groups = {};
        baseList.forEach(record => {
            const contractNo = record.contract_number || record.contract_no || 'N/A';
            if (!groups[contractNo]) {
                groups[contractNo] = {
                    contract_number: contractNo,
                    trips: [],
                    totalQuantity: 0,
                    trucks: new Set(),
                };
            }
            groups[contractNo].trips.push(record);
            const qty = parseFloat(record.loaded_quantity || record.quantity || 0);
            if (!isNaN(qty)) {
                groups[contractNo].totalQuantity += qty;
            }
            if (record.truck_no) {
                groups[contractNo].trucks.add(record.truck_no);
            }
        });

        return Object.values(groups).map(g => ({
            ...g,
            totalQuantity: g.totalQuantity.toFixed(2),
            trucks: Array.from(g.trucks),
        }));
    }, [displayedSuggestions]);

    const toggleExpandContract = (contractNumber) => {
        setExpandedContracts(prev => ({
            ...prev,
            [contractNumber]: !prev[contractNumber]
        }));
    };

    const handleSearch = () => {
        if (!truckNumber.trim()) return;
        dispatch(searchLoadingRecordsRequest({ truck_no: truckNumber }));
        setShowSuggestions(true);
    };

    const handleSelectRecord = (record) => {
        setPendingRecord(record);
        dispatch(getContractMyRoleRequest(record.contract_id));
    };





    const handleSubmit = () => {
        if (!unloadingId) {
            setModalSuccess(false);
            setModalMessage("Unloading ID not found. Cannot submit report.");
            setModalVisible(true);
            return;
        }
        if (documents.interimReport.length === 0) {
            setModalSuccess(false);
            setModalMessage("Please upload at least one interim report image.");
            setModalVisible(true);
            return;
        }

        const data = {
            interimReport: documents.interimReport[0] || null,
            stop_further_unloading: 'no',
            accept_interim_report: 'accepted',
            remarks: remarks || 'Interim report submitted via mobile app'
        };

        dispatch(addInterimReportRequest({ id: unloadingId, data }));
    };

    const handlePickImage = async (key, fromCamera = false) => {
        try {
            let result;
            if (fromCamera) {
                result = await ImagePicker.openCamera({
                    width: 800,
                    height: 800,
                    cropping: true,
                    compressImageQuality: 0.8,
                    mediaType: 'photo',
                    includeBase64: true,
                });
            } else {
                result = await ImagePicker.openPicker({
                    multiple: true,
                    maxFiles: 5,
                    mediaType: 'photo',
                    cropping: false,
                    compressImageQuality: 0.8,
                    includeBase64: true,
                });
            }

            if (result) {
                const newFiles = Array.isArray(result) ? result : [result];
                const formattedFiles = newFiles.map(file => {
                    const uri = Platform.OS === 'android' && !file.path.startsWith('file://')
                        ? `file://${file.path}`
                        : file.path;
                    return {
                        uri: uri,
                        type: file.mime,
                        name: file.filename || `image_${Date.now()}.jpg`,
                        size: file.size,
                        base64: file.data,
                    };
                });

                setDocuments(prev => ({
                    ...prev,
                    [key]: [...prev[key], ...formattedFiles]
                }));
            }
        } catch (pickerErr) {
            console.log("ImagePicker Error:", pickerErr);
        }
    };

    const removeDocument = (key, index) => {
        setDocuments(prev => {
            const newList = [...prev[key]];
            newList.splice(index, 1);
            return {
                ...prev,
                [key]: newList
            };
        });
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color={COLORS.title} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Interim Quality Report</Text>
        </View>
    );

    const renderStats = () => (
        <View style={styles.statsRow}>
            <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: '#EEF2FF' }]}>
                    <Icon name="list" size={16} color={COLORS.primary} />
                </View>
                <Text style={styles.statLabel}>TOTAL LOADINGS</Text>
                <Text style={styles.statValue}>{stats.totalLoadings}</Text>
            </View>
            <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: '#E6F7ED' }]}>
                    <Icon name="calendar" size={16} color={COLORS.success} />
                </View>
                <Text style={styles.statLabel}>TODAY</Text>
                <Text style={styles.statValue}>{stats.todayLoadings}</Text>
            </View>
            <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: '#FFF7E6' }]}>
                    <Icon name="truck" size={16} color={'#FFB020'} />
                </View>
                <Text style={styles.statLabel}>UNIQUE TRUCKS</Text>
                <Text style={styles.statValue}>{stats.uniqueTrucks}</Text>
            </View>
            <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: '#FFF0F0' }]}>
                    <Icon name="archive" size={16} color={COLORS.danger} />
                </View>
                <Text style={styles.statLabel}>TOTAL QTY</Text>
                <Text style={styles.statValue}>{stats.totalQty}</Text>
            </View>
        </View>
    );

    const renderLoadingDetailsModal = () => {
        if (!detailsRecord) return null;

        const commodity = detailsRecord.loadingCommodityDetails?.[0] || {};
        const loadingDateStr = detailsRecord.date_of_loading || detailsRecord.created_at || detailsRecord.createdAt;

        const formatDate = (dateString) => {
            if (!dateString) return 'N/A';
            try {
                return new Date(dateString).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                });
            } catch {
                return dateString;
            }
        };

        const formatTime = (dateString) => {
            if (!dateString) return '';
            try {
                return new Date(dateString).toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                });
            } catch {
                return '';
            }
        };

        const renderModalDocCard = (title, docPath) => {
            const isUploaded = !!docPath;
            return (
                <View style={styles.modalDocCard}>
                    <View style={[styles.modalDocIconWrapper, { backgroundColor: isUploaded ? '#E6F7ED' : '#F5F5F5' }]}>
                        <Icon name="file-text" size={16} color={isUploaded ? COLORS.success : '#8A8A8F'} />
                    </View>
                    <View style={{ flex: 1, marginLeft: 8 }}>
                        <Text style={styles.modalDocCardTitle} numberOfLines={1}>{title}</Text>
                        <Text style={[styles.modalDocCardStatus, { color: isUploaded ? COLORS.success : '#8A8A8F' }]}>
                            {isUploaded ? 'Uploaded' : 'Not uploaded'}
                        </Text>
                    </View>
                    {isUploaded && (
                        <TouchableOpacity activeOpacity={0.7} style={styles.modalDocViewBtn}>
                            <Text style={styles.modalDocViewText}>View</Text>
                        </TouchableOpacity>
                    )}
                </View>
            );
        };

        return (
            <Modal
                visible={!!detailsRecord}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setDetailsRecord(null)}
            >
                <View style={styles.detailsModalOverlay}>
                    <View style={styles.detailsModalContent}>
                        {/* Modal Header */}
                        <View style={styles.detailsModalHeader}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.detailsModalTitle}>{detailsRecord.truck_no || 'N/A'}</Text>
                                <Text style={styles.detailsModalSubtitle}>Contract: {detailsRecord.contract_number || 'N/A'}</Text>
                            </View>
                            <TouchableOpacity onPress={() => setDetailsRecord(null)} style={styles.detailsModalCloseBtn}>
                                <Icon name="x" size={24} color={COLORS.white} />
                            </TouchableOpacity>
                        </View>

                        {/* Modal Body */}
                        <ScrollView contentContainerStyle={styles.detailsModalBody} showsVerticalScrollIndicator={false}>
                            {/* General Summary */}
                            <View style={styles.modalSummaryGrid}>
                                <View style={styles.modalSummaryCol}>
                                    <Text style={styles.modalSummaryLabel}>CONTRACT NO.</Text>
                                    <Text style={styles.modalSummaryValue} numberOfLines={1}>{detailsRecord.contract_number || 'N/A'}</Text>
                                </View>
                                <View style={styles.modalSummaryCol}>
                                    <Text style={styles.modalSummaryLabel}>INVOICE NO.</Text>
                                    <Text style={styles.modalSummaryValue} numberOfLines={1}>{detailsRecord.invoice_number || '-'}</Text>
                                </View>
                                <View style={styles.modalSummaryCol}>
                                    <Text style={styles.modalSummaryLabel}>LOADING DATE</Text>
                                    <Text style={styles.modalSummaryValue}>{formatDate(loadingDateStr)}</Text>
                                </View>
                                <View style={styles.modalSummaryCol}>
                                    <Text style={styles.modalSummaryLabel}>CREATED</Text>
                                    <Text style={styles.modalSummaryValue}>
                                        {formatDate(detailsRecord.created_at || detailsRecord.createdAt)}
                                        {formatTime(detailsRecord.created_at || detailsRecord.createdAt) ? `, ${formatTime(detailsRecord.created_at || detailsRecord.createdAt)}` : ''}
                                    </Text>
                                </View>
                            </View>

                            {/* Vehicle & Driver Section */}
                            <Text style={styles.modalSectionTitle}>Vehicle & Driver</Text>
                            <View style={styles.modalVehicleDriverRow}>
                                <View style={styles.modalTruckCard}>
                                    <Icon name="truck" size={24} color={COLORS.primary} />
                                    <Text style={styles.modalTruckLabel}>TRUCK NO.</Text>
                                    <Text style={styles.modalTruckValue}>{detailsRecord.truck_no || 'N/A'}</Text>
                                </View>
                                <View style={styles.modalDriverDetails}>
                                    <View style={styles.modalDriverField}>
                                        <Text style={styles.modalDriverLabel}>DRIVER NAME</Text>
                                        <Text style={styles.modalDriverValue}>{detailsRecord.driver_name || 'N/A'}</Text>
                                    </View>
                                    <View style={styles.modalDriverField}>
                                        <Text style={styles.modalDriverLabel}>MOBILE NO.</Text>
                                        <Text style={styles.modalDriverValue}>{detailsRecord.driver_mobile_no || 'N/A'}</Text>
                                    </View>
                                    <View style={styles.modalDriverField}>
                                        <Text style={styles.modalDriverLabel}>LOADING DATE</Text>
                                        <Text style={styles.modalDriverValue}>{formatDate(loadingDateStr)}</Text>
                                    </View>
                                </View>
                            </View>

                            {/* Commodity Details Table */}
                            <Text style={styles.modalSectionTitle}>Commodity Details</Text>
                            <View style={styles.modalTableContainer}>
                                <View style={styles.modalTableHeader}>
                                    <Text style={[styles.modalTableHeadText, { width: '8%' }]}>#</Text>
                                    <Text style={[styles.modalTableHeadText, { width: '22%' }]}>CATEGORY</Text>
                                    <Text style={[styles.modalTableHeadText, { width: '25%' }]}>SUBCATEGORY</Text>
                                    <Text style={[styles.modalTableHeadText, { width: '20%' }]}>VARIETY</Text>
                                    <Text style={[styles.modalTableHeadText, { width: '25%', textAlign: 'right' }]}>QTY (UNIT)</Text>
                                </View>

                                <View style={styles.modalTableRow}>
                                    <Text style={[styles.modalTableCellText, { width: '8%' }]}>1</Text>
                                    <Text style={[styles.modalTableCellText, { width: '22%' }]} numberOfLines={1}>
                                        {commodity.category?.category_name || 'N/A'}
                                    </Text>
                                    <Text style={[styles.modalTableCellText, { width: '25%' }]} numberOfLines={1}>
                                        {commodity.subcategory?.subcategory_name || commodity.subCategory?.sub_category_name || 'N/A'}
                                    </Text>
                                    <Text style={[styles.modalTableCellText, { width: '20%' }]} numberOfLines={1}>
                                        {commodity.variety?.variety_name || 'N/A'}
                                    </Text>
                                    <Text style={[styles.modalTableCellText, { width: '25%', textAlign: 'right', fontWeight: '700', color: COLORS.primary }]}>
                                        {detailsRecord.loaded_quantity || '0.000'} {commodity.loaded_quantity_unit || 'MT'}
                                    </Text>
                                </View>

                                <View style={styles.modalTableFooter}>
                                    <Text style={styles.modalTableFooterLabel}>Total Quantity</Text>
                                    <Text style={styles.modalTableFooterValue}>
                                        {detailsRecord.loaded_quantity || '0.000'} {commodity.loaded_quantity_unit || 'MT'}
                                    </Text>
                                </View>
                            </View>

                            {/* Documents Section */}
                            <Text style={styles.modalSectionTitle}>Documents</Text>
                            <View style={styles.modalDocsGrid}>
                                {renderModalDocCard('Bilti', getDocumentPath(detailsRecord, 'bilti'))}
                                {renderModalDocCard('Weight Scale Ticket', getDocumentPath(detailsRecord, 'weight_scale_ticket'))}
                                {renderModalDocCard('Quality Report', getDocumentPath(detailsRecord, 'quality_report'))}
                                {renderModalDocCard('Mandi NOC', getDocumentPath(detailsRecord, 'mandi_noc'))}
                                {renderModalDocCard('E-way Bill', getDocumentPath(detailsRecord, 'e_way_bill'))}
                                {renderModalDocCard('Insurance', getDocumentPath(detailsRecord, 'insurance'))}
                                {renderModalDocCard('Other Documents', getDocumentPath(detailsRecord, 'other_documents'))}
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        );
    };

    const renderTruckSearch = () => (
        <View style={styles.card}>
            <Text style={styles.label}>Truck Search</Text>
            <TruckSearchInput
                value={truckNumber}
                onChangeText={(text) => {
                    setTruckNumber(text);
                    setShowSuggestions(true);
                }}
                onSearch={handleSearch}
                loading={searchLoading || isFetchingLoadings}
            />

            {showSuggestions && groupedSuggestions?.length > 0 && (
                <View style={styles.suggestionsList}>
                    <Text style={{ ...FONTS.fontSm, color: COLORS.label, marginVertical: 8, fontWeight: '600' }}>
                        {truckNumber ? 'Matching Contracts' : 'Available Loadings'}
                    </Text>
                    {groupedSuggestions.map((group, groupIdx) => {
                        const isExpanded = !!expandedContracts[group.contract_number];
                        const displayTrucks = group.trucks.slice(0, 2).join(', ') + (group.trucks.length > 2 ? '...' : '');

                        return (
                            <View key={groupIdx} style={styles.groupedCard}>
                                {/* Header of Grouped Contract */}
                                <View style={styles.groupedHeader}>
                                    <View style={styles.groupedHeaderLeft}>
                                        <View style={styles.groupedIconCircle}>
                                            <Icon name="file-text" size={16} color={COLORS.primary} />
                                        </View>
                                        <View style={{ marginLeft: 10, flex: 1 }}>
                                            <Text style={styles.groupedContractNo} numberOfLines={1}>{group.contract_number}</Text>
                                            <Text style={styles.groupedContractSubtitle}>
                                                {group.trips.length} {group.trips.length === 1 ? 'trip' : 'trips'} • {group.trucks.length} {group.trucks.length === 1 ? 'truck' : 'trucks'}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Badges in header */}
                                    <View style={styles.groupedBadgesRow}>
                                        <View style={[styles.inlineBadge, { backgroundColor: '#E6F7ED' }]}>
                                            <Text style={[styles.inlineBadgeText, { color: COLORS.success }]}>{group.trips.length} Trips</Text>
                                        </View>
                                        <View style={[styles.inlineBadge, { backgroundColor: '#FFF7E6' }]}>
                                            <Text style={[styles.inlineBadgeText, { color: '#FFB020' }]}>{group.totalQuantity} MT</Text>
                                        </View>
                                    </View>
                                </View>

                                {/* Truck Info & Action */}
                                <View style={styles.groupedFooter}>
                                    <Text style={styles.groupedTrucksText} numberOfLines={1}>
                                        Truck: <Text style={{ fontWeight: '700', color: COLORS.title }}>{displayTrucks || 'N/A'}</Text>
                                    </Text>

                                    {group.trips.length > 1 ? (
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            onPress={() => toggleExpandContract(group.contract_number)}
                                            style={styles.expandToggleBtn}
                                        >
                                            <Text style={styles.expandToggleText}>{isExpanded ? 'Collapse' : 'Expand'}</Text>
                                            <Icon name={isExpanded ? 'chevron-up' : 'chevron-down'} size={14} color={COLORS.primary} style={{ marginLeft: 4 }} />
                                        </TouchableOpacity>
                                    ) : (
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                onPress={() => setDetailsRecord(group.trips[0])}
                                                style={styles.actionViewBtn}
                                            >
                                                <Text style={styles.actionViewText}>View</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                onPress={() => handleSelectRecord(group.trips[0])}
                                                style={styles.actionSelectBtn}
                                            >
                                                <Text style={styles.actionSelectText}>Select</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                </View>

                                {/* Expanded list of trips */}
                                {isExpanded && group.trips.length > 1 && (
                                    <View style={styles.expandedTripsContainer}>
                                        <View style={styles.expandedDivider} />
                                        {group.trips.map((trip, tripIdx) => (
                                            <View key={tripIdx} style={styles.tripRowItem}>
                                                <View style={{ flex: 1, marginRight: 8 }}>
                                                    <Text style={styles.tripTruckNo}>Trip #{tripIdx + 1}: {trip.truck_no}</Text>
                                                    <Text style={styles.tripDriverText} numberOfLines={1}>
                                                        {trip.driver_name || 'No Name'} • {trip.driver_mobile_no || 'No Mobile'}
                                                    </Text>
                                                    <Text style={styles.tripDateText}>
                                                        {trip.date_of_loading ? new Date(trip.date_of_loading).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'N/A'}
                                                    </Text>
                                                </View>
                                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                    <TouchableOpacity
                                                        activeOpacity={0.8}
                                                        onPress={() => setDetailsRecord(trip)}
                                                        style={styles.actionViewBtn}
                                                    >
                                                        <Text style={styles.actionViewText}>View</Text>
                                                    </TouchableOpacity>
                                                    <TouchableOpacity
                                                        activeOpacity={0.8}
                                                        onPress={() => handleSelectRecord(trip)}
                                                        style={styles.actionSelectBtn}
                                                    >
                                                        <Text style={styles.actionSelectText}>Select</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            </View>
                                        ))}
                                    </View>
                                )}
                            </View>
                        );
                    })}
                </View>
            )}

            {showSuggestions && groupedSuggestions?.length === 0 && (
                <View style={{ paddingVertical: 15, alignItems: 'center' }}>
                    <Text style={{ ...FONTS.fontSm, color: COLORS.label }}>No matching loading records found</Text>
                </View>
            )}
        </View>
    );

    const renderSelectedRecordInfo = () => {
        const record = contract || selectedLoadingRecord;
        if (!record) return null;

        const loadingDateStr = record.date_of_loading || record.created_at || record.createdAt;
        const formatDate = (dateString) => {
            if (!dateString) return 'N/A';
            try {
                return new Date(dateString).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                });
            } catch {
                return dateString;
            }
        };

        return (
            <View style={styles.card}>
                <View style={styles.selectedRecordHeaderRow}>
                    <Text style={styles.label}>Selected Loading Record</Text>
                </View>

                {/* Info Grid */}
                <View style={styles.selectedInfoGrid}>
                    <View style={styles.selectedInfoCol}>
                        <Text style={styles.selectedInfoLabel}>CONTRACT</Text>
                        <Text style={styles.selectedInfoValue}>{record.contract_number || record.contract_no || 'N/A'}</Text>
                    </View>
                    <View style={styles.selectedInfoCol}>
                        <Text style={styles.selectedInfoLabel}>TRUCK</Text>
                        <Text style={styles.selectedInfoValue}>{record.truck_no || record.contractLoading?.truck_no || 'N/A'}</Text>
                    </View>
                    <View style={styles.selectedInfoCol}>
                        <Text style={styles.selectedInfoLabel}>DRIVER</Text>
                        <Text style={styles.selectedInfoValue}>{record.driver_name || record.contractLoading?.driver_name || 'N/A'}</Text>
                    </View>
                    <View style={styles.selectedInfoCol}>
                        <Text style={styles.selectedInfoLabel}>LOADING DATE</Text>
                        <Text style={styles.selectedInfoValue}>{formatDate(loadingDateStr)}</Text>
                    </View>
                </View>
            </View>
        );
    };

    const renderUploadCard = (title, key) => {
        const files = documents[key] || [];

        return (
            <View style={styles.card}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                    <Text style={styles.label}>{title}</Text>
                    <Text style={{ ...FONTS.fontSm, color: COLORS.label }}>{files.length} items</Text>
                </View>

                {files.length > 0 && (
                    <View style={styles.previewContainer}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {files.map((file, index) => (
                                <View key={index} style={styles.previewItem}>
                                    <Image source={{ uri: file.uri }} style={styles.previewImage} />
                                    <TouchableOpacity
                                        style={styles.removeBtn}
                                        onPress={() => removeDocument(key, index)}
                                    >
                                        <Icon name="x" size={12} color={COLORS.white} />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </ScrollView>
                    </View>
                )}

                <View style={styles.uploadButtonsRow}>
                    <TouchableOpacity
                        style={[styles.uploadBtn, {
                            backgroundColor: COLORS.primaryLight,
                            borderWidth: 0,
                            shadowColor: COLORS.primary,
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: 0.3,
                            shadowRadius: 5,
                            elevation: 6
                        }]}
                        onPress={() => handlePickImage(key, true)}
                    >
                        <Icon name="camera" size={20} color={COLORS.primary} />
                        <Text style={[styles.uploadBtnText, { color: COLORS.primary }]}>Take Photo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.uploadBtn, { backgroundColor: '#F8F9FA', borderColor: '#EEE', borderWidth: 1 }]}
                        onPress={() => handlePickImage(key, false)}
                    >
                        <Icon name="image" size={20} color={COLORS.text} />
                        <Text style={styles.uploadBtnText}>Browse</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    const renderSelectedCommodities = () => {
        const record = contract || selectedLoadingRecord;
        if (!record) return null;

        const commodities = record.loadingCommodityDetails || record.contractLoading?.loadingCommodityDetails || [];
        if (commodities.length === 0) return null;

        return (
            <View style={styles.card}>
                <Text style={styles.label}>Selected Commodities</Text>
                <View style={styles.commoditiesBadgeRow}>
                    {commodities.map((item, index) => {
                        const categoryName = item.category?.category_name || 'N/A';
                        const subcategoryName = item.subcategory?.subcategory_name || item.subCategory?.sub_category_name || '';
                        const varietyName = item.variety?.variety_name || '';
                        const titleText = [categoryName, subcategoryName, varietyName].filter(Boolean).join(' > ');

                        return (
                            <View key={item.id || index} style={styles.commodityBadge}>
                                <Icon name="box" size={12} color={COLORS.primary} style={{ marginRight: 6 }} />
                                <Text style={styles.commodityBadgeText}>{titleText}</Text>
                            </View>
                        );
                    })}
                </View>
            </View>
        );
    };

    const renderRemarksCard = () => {
        return (
            <View style={styles.card}>
                <Text style={styles.label}>Remarks</Text>
                <TextInput
                    style={styles.remarksInput}
                    placeholder="e.g. First batch check during unloading..."
                    placeholderTextColor={COLORS.label}
                    multiline={true}
                    numberOfLines={4}
                    value={remarks}
                    onChangeText={setRemarks}
                />
            </View>
        );
    };

    const renderPostSubmitOptions = () => (
        <View>
            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Next Actions</Text>

            <TouchableOpacity style={styles.actionCard} onPress={() => {
                setShowPostSubmit(false);
                setDocuments({ interimReport: [] });
                setRemarks('');
            }}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.success }]}>
                    <Icon name="play" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Resume / Add Another</Text>
                    <Text style={styles.actionDesc}>Submit another interim report</Text>
                </View>
                <Icon name="chevron-right" size={24} color={COLORS.label} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate("RejectConsignments", { contract })}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.error }]}>
                    <Icon name="pause" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Halt & Report Issue</Text>
                    <Text style={styles.actionDesc}>Stop unloading due to quality flags</Text>
                </View>
                <Icon name="chevron-right" size={24} color={COLORS.label} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.goBack()}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.info }]}>
                    <Icon name="home" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Back to Menu</Text>
                    <Text style={styles.actionDesc}>Return to previous screen</Text>
                </View>
                <Icon name="chevron-right" size={24} color={COLORS.label} />
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {renderHeader()}
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {!showPostSubmit ? (
                    <>
                        {(!selectedLoadingRecord && !contract) ? (
                            <>
                                {renderStats()}
                                {renderTruckSearch()}
                            </>
                        ) : (
                            <>
                                {renderSelectedRecordInfo()}
                                {renderSelectedCommodities()}
                                {renderUploadCard("Interim Quality Report", "interimReport")}
                                {renderRemarksCard()}

                                <View style={{ marginTop: 25, marginBottom: 40 }}>
                                    {submitLoading ? (
                                        <ActivityIndicator size="large" color={COLORS.primary} />
                                    ) : (
                                        <CustomButton title="Submit Report" onPress={handleSubmit} />
                                    )}
                                </View>
                            </>
                        )}
                    </>
                ) : (
                    renderPostSubmitOptions()
                )}

            </ScrollView>
            <CustomAlert
                visible={modalVisible}
                isSuccess={modalSuccess}
                message={modalMessage}
                onClose={handleCloseModal}
            />
            {renderLoadingDetailsModal()}
        </SafeAreaView>
    );
};

const TruckSearchInput = ({ value, onChangeText, onSearch, loading }) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={styles.searchContainer}>
            <View style={[
                styles.inputWrapper,
                isFocused && styles.inputWrapperFocused
            ]}>
                <Icon name="search" size={20} color={isFocused ? COLORS.primary : COLORS.text} style={styles.searchIcon} />
                <TextInput
                    style={styles.input}
                    placeholder="Enter Truck No"
                    placeholderTextColor={COLORS.label}
                    value={value}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    onChangeText={onChangeText}
                    autoCapitalize="characters"
                />
            </View>
            <TouchableOpacity style={styles.searchBtn} onPress={onSearch} disabled={loading}>
                {loading ? (
                    <ActivityIndicator color={COLORS.white} />
                ) : (
                    <Icon name="arrow-right" size={24} color={COLORS.white} />
                )}
            </TouchableOpacity>
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        backgroundColor: COLORS.white,
        elevation: 2,
    },
    backButton: {
        marginRight: 15,
        padding: 5,
    },
    headerTitle: {
        ...FONTS.h4,
        color: COLORS.title,
    },
    scrollContent: {
        padding: 20,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
    },
    label: {
        ...FONTS.h6,
        color: COLORS.title,
        marginBottom: 12,
        fontWeight: '700',
    },
    input: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#EEE',
        borderRadius: 8,
        padding: 12,
        ...FONTS.font,
        color: COLORS.title,
    },
    previewContainer: {
        flexDirection: 'row',
        marginBottom: 15,
    },
    previewItem: {
        marginRight: 10,
        position: 'relative',
    },
    previewImage: {
        width: 80,
        height: 80,
        borderRadius: 8,
    },
    removeBtn: {
        position: 'absolute',
        top: -5,
        right: -5,
        backgroundColor: COLORS.error,
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.white
    },
    uploadButtonsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    uploadBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 8,
        gap: 8,
    },
    uploadBtnText: {
        ...FONTS.fontSm,
        fontWeight: '600',
        color: COLORS.text
    },
    suggestionsList: {
        marginTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    suggestionItem: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    suggestionText: {
        ...FONTS.font,
        color: COLORS.text,
    },
    sectionTitle: {
        ...FONTS.h4,
        color: COLORS.title,
        fontWeight: '700',
        marginBottom: 15,
    },
    actionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        padding: 20,
        borderRadius: 16,
        marginBottom: 16,
        elevation: 3,
    },
    actionIcon: {
        height: 50,
        width: 50,
        borderRadius: 25,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 20,
    },
    actionTitle: {
        ...FONTS.h6,
        color: COLORS.title,
        marginBottom: 4,
        fontWeight: '600',
    },
    actionDesc: {
        ...FONTS.fontSm,
        color: COLORS.label,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    inputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        paddingHorizontal: 15,
        marginRight: 12,
        height: 55,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    inputWrapperFocused: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.white,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchBtn: {
        backgroundColor: COLORS.primary,
        height: 55,
        width: 55,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 6,
    },
    statsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    statCard: {
        width: '48%',
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 5,
        elevation: 2,
    },
    statIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    statLabel: {
        ...FONTS.fontXs,
        color: COLORS.label,
        fontWeight: '700',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    statValue: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 14,
    },
    groupedCard: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        padding: 14,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 5,
        elevation: 1,
    },
    groupedHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
        paddingBottom: 10,
        marginBottom: 10,
    },
    groupedHeaderLeft: {
        flexDirection: 'row',
        flex: 1,
        marginRight: 8,
        alignItems: 'center',
    },
    groupedIconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: COLORS.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    groupedContractNo: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 14,
    },
    groupedContractSubtitle: {
        ...FONTS.fontSm,
        color: COLORS.label,
        marginTop: 2,
    },
    groupedBadgesRow: {
        flexDirection: 'row',
        gap: 6,
        alignItems: 'center',
    },
    inlineBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    inlineBadgeText: {
        ...FONTS.fontXs,
        fontWeight: '700',
        fontSize: 9,
        textTransform: 'uppercase',
    },
    groupedFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    groupedTrucksText: {
        ...FONTS.fontSm,
        color: COLORS.label,
        flex: 1,
        marginRight: 10,
    },
    expandToggleBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primaryLight,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    expandToggleText: {
        ...FONTS.fontXs,
        fontWeight: '700',
        color: COLORS.primary,
    },
    actionViewBtn: {
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        marginRight: 6,
    },
    actionViewText: {
        ...FONTS.fontXs,
        fontWeight: '700',
        color: COLORS.text,
    },
    actionSelectBtn: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    actionSelectText: {
        ...FONTS.fontXs,
        fontWeight: '700',
        color: COLORS.white,
    },
    expandedTripsContainer: {
        marginTop: 8,
    },
    expandedDivider: {
        height: 1,
        backgroundColor: '#F0F0F0',
        marginBottom: 8,
    },
    tripRowItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F9FAFB',
    },
    tripTruckNo: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 12,
    },
    tripDriverText: {
        ...FONTS.fontSm,
        color: COLORS.text,
        marginTop: 2,
    },
    tripDateText: {
        ...FONTS.fontXs,
        color: COLORS.label,
        marginTop: 2,
    },
    detailsModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    detailsModalContent: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        overflow: 'hidden',
        width: '94%',
        maxHeight: '85%',
        elevation: 10,
    },
    detailsModalHeader: {
        backgroundColor: COLORS.primary,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    detailsModalTitle: {
        ...FONTS.fontBold,
        color: COLORS.white,
        fontSize: 18,
    },
    detailsModalSubtitle: {
        ...FONTS.fontSm,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: 2,
    },
    detailsModalCloseBtn: {
        padding: 4,
    },
    detailsModalBody: {
        padding: 16,
        paddingBottom: 30,
    },
    modalSectionTitle: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 13,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: 20,
        marginBottom: 10,
    },
    modalSummaryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        padding: 12,
        gap: 12,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    modalSummaryCol: {
        width: '46%',
    },
    modalSummaryLabel: {
        ...FONTS.fontXs,
        color: COLORS.label,
        fontWeight: '700',
        fontSize: 9,
    },
    modalSummaryValue: {
        ...FONTS.fontSm,
        color: COLORS.title,
        fontWeight: '600',
        marginTop: 2,
    },
    modalVehicleDriverRow: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
    },
    modalTruckCard: {
        flex: 0.4,
        backgroundColor: COLORS.primaryLight,
        borderRadius: 12,
        padding: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#EEF2FF',
    },
    modalTruckLabel: {
        ...FONTS.fontXs,
        color: COLORS.primary,
        fontWeight: '700',
        marginTop: 8,
        fontSize: 9,
    },
    modalTruckValue: {
        ...FONTS.fontBold,
        color: COLORS.primary,
        fontSize: 13,
        marginTop: 2,
        textAlign: 'center',
    },
    modalDriverDetails: {
        flex: 0.6,
        gap: 6,
    },
    modalDriverField: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
        paddingBottom: 4,
    },
    modalDriverLabel: {
        ...FONTS.fontXs,
        color: COLORS.label,
        fontWeight: '600',
    },
    modalDriverValue: {
        ...FONTS.fontSm,
        color: COLORS.title,
        fontWeight: '600',
    },
    modalTableContainer: {
        borderWidth: 1,
        borderColor: '#EEE',
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: COLORS.white,
    },
    modalTableHeader: {
        flexDirection: 'row',
        backgroundColor: '#F9FAFB',
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
    },
    modalTableHeadText: {
        ...FONTS.fontXs,
        color: COLORS.label,
        fontWeight: '700',
    },
    modalTableRow: {
        flexDirection: 'row',
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
        alignItems: 'center',
    },
    modalTableCellText: {
        ...FONTS.fontSm,
        color: COLORS.title,
    },
    modalTableFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 10,
        backgroundColor: '#F9FAFB',
    },
    modalTableFooterLabel: {
        ...FONTS.fontSm,
        fontWeight: '700',
        color: COLORS.title,
    },
    modalTableFooterValue: {
        ...FONTS.fontBold,
        color: COLORS.primary,
        fontSize: 13,
    },
    modalDocsGrid: {
        gap: 8,
    },
    modalDocCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        backgroundColor: '#F9FAFB',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    modalDocIconWrapper: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalDocCardTitle: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 12,
    },
    modalDocCardStatus: {
        ...FONTS.fontXs,
        fontWeight: '600',
        marginTop: 1,
    },
    modalDocViewBtn: {
        backgroundColor: COLORS.primaryLight,
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 6,
    },
    modalDocViewText: {
        ...FONTS.fontXs,
        color: COLORS.primary,
        fontWeight: '700',
    },
    selectedRecordHeaderRow: {
        marginBottom: 16,
    },
    selectedInfoGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        padding: 12,
        gap: 12,
        borderWidth: 1,
        borderColor: '#EEE',
        marginBottom: 16,
    },
    selectedInfoCol: {
        width: '46%',
    },
    selectedInfoLabel: {
        ...FONTS.fontXs,
        color: COLORS.label,
        fontWeight: '700',
        fontSize: 9,
    },
    selectedInfoValue: {
        ...FONTS.fontSm,
        color: COLORS.title,
        fontWeight: '600',
        marginTop: 2,
    },
    commoditiesBadgeRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 4,
    },
    commodityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EAF2FF',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#D0E2FF',
    },
    commodityBadgeText: {
        ...FONTS.fontSm,
        color: COLORS.primary,
        fontWeight: '600',
    },
    remarksInput: {
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        padding: 15,
        ...FONTS.font,
        color: COLORS.title,
        textAlignVertical: 'top',
        borderWidth: 1,
        borderColor: '#EEE',
    },
});

export default InterimUnloadingQualityReport;
