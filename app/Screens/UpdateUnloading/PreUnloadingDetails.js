
import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, FlatList, Modal, Image, ActivityIndicator, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomButton from '../../components/CustomButton';
import Icon from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ImagePicker from 'react-native-image-crop-picker';
import {
    submitPreUnloadingDataRequest,
    resetUnloadingState,
    setSelectedLoadingRecord,
    searchLoadingRecordsRequest
} from '../../store/slices/LoadingAndUnloading/Unloading/unloadingSlice';
import { fetchContractLoadingsRequest } from '../../store/slices/LoadingAndUnloading/loadingSlice';
import CustomAlert from '../../components/Modal/CustomAlert';
import { getContractMyRoleRequest, resetContractDetails } from '../../store/slices/contract/contractDetails/contractDetailsSlice';
import { parseContractRolePermissions } from '../../services/contract/contractPermissions';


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

const PreUnloadingDetails = ({ navigation }) => {
    const dispatch = useDispatch();
    const {
        submitLoading,
        success,
        error,
        currentUnloading,
        searchLoading,
        searchResults,
        selectedLoadingRecord,
        message
    } = useSelector((state) => state.unloading);

    const { contractLoadings = [], isFetchingLoadings } = useSelector((state) => state.loadingAndUnloading);
    const { myRole, myRoleLoading, myRoleError } = useSelector((state) => state.contractDetails);

    const [truckNumber, setTruckNumber] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(true);
    const [showPostSubmit, setShowPostSubmit] = useState(false);
    const [showVideoModal, setShowVideoModal] = useState(false);
    const [detailsRecord, setDetailsRecord] = useState(null);
    const [pendingRecord, setPendingRecord] = useState(null);
    const [expandedContracts, setExpandedContracts] = useState({});
    const [selectedCommodityIds, setSelectedCommodityIds] = useState([]);

    useEffect(() => {
        if (selectedLoadingRecord?.loadingCommodityDetails) {
            const ids = selectedLoadingRecord.loadingCommodityDetails.map(c => c.id);
            setSelectedCommodityIds(ids);
        } else {
            setSelectedCommodityIds([]);
        }
    }, [selectedLoadingRecord]);

    const toggleCommoditySelection = (id) => {
        setSelectedCommodityIds(prev => {
            if (prev.includes(id)) {
                return prev.filter(item => item !== id);
            } else {
                return [...prev, id];
            }
        });
    };

    const handleSelectAllCommodities = () => {
        if (selectedLoadingRecord?.loadingCommodityDetails) {
            const ids = selectedLoadingRecord.loadingCommodityDetails.map(c => c.id);
            setSelectedCommodityIds(ids);
        }
    };

    const handleDeselectAllCommodities = () => {
        setSelectedCommodityIds([]);
    };

    // Form data state
    const [documents, setDocuments] = useState({
        qualityReport: [], // This will be sent as pre_claim_quality_report
        weightTicket: [],  // This will be sent as pre_claim_weight_scale_ticket
    });
    const [remarks, setRemarks] = useState('');
    const [samplingVideo, setSamplingVideo] = useState(null);

    const [modalVisible, setModalVisible] = useState(false);
    const [modalSuccess, setModalSuccess] = useState(false);
    const [modalMessage, setModalMessage] = useState('');

    useEffect(() => {
        if (success) {
            setModalSuccess(true);
            setModalMessage(message || "Details submitted successfully");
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
                const roleInfo = parseContractRolePermissions(myRole);
                if (roleInfo.canCreateUnloading) {
                    dispatch(setSelectedLoadingRecord(pendingRecord));
                    setTruckNumber(pendingRecord.truck_no);
                    setShowSuggestions(false);
                } else {
                    setModalSuccess(false);
                    setModalMessage("Only Buyer can perform pre-unloading operations!");
                    setModalVisible(true);
                }
                setPendingRecord(null);
                dispatch(resetContractDetails());
            } else if (myRoleError) {
                setModalSuccess(false);
                setModalMessage(myRoleError || "Failed to verify contract permissions");
                setModalVisible(true);
                setPendingRecord(null);
            }
        }
    }, [myRole, myRoleLoading, myRoleError, pendingRecord, dispatch]);


    useEffect(() => {
        dispatch(fetchContractLoadingsRequest());
    }, [dispatch]);

    const displayedSuggestions = useMemo(() => {
        const query = truckNumber.trim().toLowerCase();
        if (!query) {
            return contractLoadings;
        }

        // Filter local contractLoadings first
        const localFiltered = contractLoadings.filter(record =>
            (record.truck_no || '').toLowerCase().includes(query) ||
            (record.contract_number || record.contract_no || '').toLowerCase().includes(query)
        );

        if (localFiltered.length > 0) {
            return localFiltered;
        }

        // Fallback to API search results
        return searchResults || [];
    }, [contractLoadings, truckNumber, searchResults]);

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

        // Count today's loadings
        const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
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

    const groupedSuggestions = useMemo(() => {
        const baseList = displayedSuggestions || [];

        // Group baseList by contract_number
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
        console.log("--- SUBMISSION START ---");
        if (selectedCommodityIds.length === 0) {
            console.log("Error: No commodity selected");
            Alert.alert("Error", "Please select at least one commodity to proceed");
            return;
        }

        // Prepare main unloading record data
        const mainData = {
            contract_loading_id: selectedLoadingRecord.id, // ID from Search result
            contract_number: selectedLoadingRecord.contract_number,
            contract_id: selectedLoadingRecord.contract_id,
            invoice_id: selectedLoadingRecord.invoice_id,
            unloading_status: "pending"
        };
        console.log("Main Record Data:", mainData);

        // Prepare detail data (Pre-Unloading)
        const detailData = {
            qualityReport: documents.qualityReport[0] || null,
            weightTicket: documents.weightTicket[0] || null,
            remarks: remarks || ''
        };

        console.log("Final Detail Data Payload:", detailData);
        console.log("Dispatching submitPreUnloadingDataRequest (Saga)...");
        dispatch(submitPreUnloadingDataRequest({ mainData, detailData }));
    };

    // --- Media Handlers ---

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
        } catch (error) {
            console.log("ImagePicker Error:", error);
        }
    };

    const handlePickVideo = async (fromCamera = false) => {
        try {
            let result;
            if (fromCamera) {
                result = await ImagePicker.openCamera({
                    mediaType: 'video',
                    compressVideoPreset: 'MediumQuality',
                });
            } else {
                result = await ImagePicker.openPicker({
                    mediaType: 'video',
                });
            }

            if (result) {
                const uri = Platform.OS === 'android' && !result.path.startsWith('file://')
                    ? `file://${result.path}`
                    : result.path;
                setSamplingVideo({
                    uri: uri,
                    type: result.mime,
                    name: `video_${Date.now()}.mp4`,
                });
            }
        } catch (error) {
            console.log("VideoPicker Error:", error);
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

    const removeVideo = () => {
        setSamplingVideo(null);
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => {
                dispatch(resetUnloadingState());
                navigation.goBack();
            }} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color={COLORS.title} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Pre-Unloading Details</Text>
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
                                                disabled={myRoleLoading}
                                            >
                                                {myRoleLoading && pendingRecord?.id === group.trips[0].id ? (
                                                    <ActivityIndicator size="small" color={COLORS.white} />
                                                ) : (
                                                    <Text style={styles.actionSelectText}>Select</Text>
                                                )}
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
                                                        disabled={myRoleLoading}
                                                    >
                                                        {myRoleLoading && pendingRecord?.id === trip.id ? (
                                                            <ActivityIndicator size="small" color={COLORS.white} />
                                                        ) : (
                                                            <Text style={styles.actionSelectText}>Select</Text>
                                                        )}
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

    const renderSelectedRecordCommodities = () => {
        if (!selectedLoadingRecord) return null;

        const loadingDateStr = selectedLoadingRecord.date_of_loading || selectedLoadingRecord.created_at || selectedLoadingRecord.createdAt;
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

        const commodities = selectedLoadingRecord.loadingCommodityDetails || [];
        const selectedCount = selectedCommodityIds.length;
        const totalCount = commodities.length;

        return (
            <View style={styles.card}>
                <View style={styles.selectedRecordHeaderRow}>
                    <Text style={styles.label}>Select Commodities</Text>
                </View>

                {/* Info Grid */}
                <View style={styles.selectedInfoGrid}>
                    <View style={styles.selectedInfoCol}>
                        <Text style={styles.selectedInfoLabel}>CONTRACT</Text>
                        <Text style={styles.selectedInfoValue}>{selectedLoadingRecord.contract_number || selectedLoadingRecord.contract_no || 'N/A'}</Text>
                    </View>
                    <View style={styles.selectedInfoCol}>
                        <Text style={styles.selectedInfoLabel}>TRUCK</Text>
                        <Text style={styles.selectedInfoValue}>{selectedLoadingRecord.truck_no || 'N/A'}</Text>
                    </View>
                    <View style={styles.selectedInfoCol}>
                        <Text style={styles.selectedInfoLabel}>DRIVER</Text>
                        <Text style={styles.selectedInfoValue}>{selectedLoadingRecord.driver_name || 'N/A'}</Text>
                    </View>
                    <View style={styles.selectedInfoCol}>
                        <Text style={styles.selectedInfoLabel}>LOADING DATE</Text>
                        <Text style={styles.selectedInfoValue}>{formatDate(loadingDateStr)}</Text>
                    </View>
                </View>

                {/* Select Commodities Section */}
                <View style={styles.commoditiesSection}>
                    <View style={styles.commoditiesSectionHeader}>
                        <Text style={styles.commoditiesCountLabel}>
                            COMMODITIES IN THIS LOADING ({selectedCount} OF {totalCount} SELECTED)
                        </Text>
                        <View style={styles.selectActionsRow}>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={handleSelectAllCommodities}
                                style={styles.selectActionPill}
                            >
                                <Text style={styles.selectActionsText}>Select All</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={handleDeselectAllCommodities}
                                style={styles.selectActionPill}
                            >
                                <Text style={styles.selectActionsText}>Deselect All</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {commodities.map((item, index) => {
                        const isSelected = selectedCommodityIds.includes(item.id);
                        const categoryName = item.category?.category_name || 'N/A';
                        const subcategoryName = item.subcategory?.subcategory_name || item.subCategory?.sub_category_name || '';
                        const varietyName = item.variety?.variety_name || '';

                        const titleText = [categoryName, subcategoryName, varietyName].filter(Boolean).join(' > ');
                        const qtyText = `Loaded: ${item.loaded_quantity || '0.00'} ${item.loaded_quantity_unit || 'MT'}`;

                        return (
                            <TouchableOpacity
                                key={item.id || index}
                                activeOpacity={0.9}
                                onPress={() => toggleCommoditySelection(item.id)}
                                style={[
                                    styles.commodityItemRow,
                                    isSelected && styles.commodityItemRowSelected
                                ]}
                            >
                                <View style={styles.commodityItemLeft}>
                                    <View style={[styles.checkboxContainer, isSelected && styles.checkboxContainerSelected]}>
                                        {isSelected && <Icon name="check" size={12} color={COLORS.white} />}
                                    </View>

                                    <View style={[styles.commodityIconWrapper, isSelected && styles.commodityIconWrapperSelected]}>
                                        <Icon name="box" size={16} color={isSelected ? COLORS.primary : '#8A8A8F'} />
                                    </View>

                                    <View style={{ marginLeft: 12, flex: 1 }}>
                                        <Text style={[styles.commodityItemTitle, isSelected && styles.commodityItemTitleSelected]} numberOfLines={1}>
                                            {titleText}
                                        </Text>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                                            <Icon name="package" size={12} color={'#8A8A8F'} style={{ marginRight: 4 }} />
                                            <Text style={styles.commodityItemQty}>{qtyText}</Text>
                                        </View>
                                    </View>
                                </View>

                                {isSelected && (
                                    <View style={styles.selectedBadge}>
                                        <Text style={styles.selectedBadgeText}>Selected</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    })}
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
                            elevation: 2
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

    const renderPostSubmitOptions = () => (
        <View>
            <View style={styles.successMessage}>
                <Icon name="check-circle" size={60} color={COLORS.success} />
                <Text style={styles.successTitle}>Submitted Successfully!</Text>
                <Text style={styles.successDesc}>The pre-unloading inspection details have been recorded.</Text>
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Next Actions</Text>
            <TouchableOpacity style={styles.actionCard} onPress={() => setShowVideoModal(true)}>
                <View style={styles.actionIcon}>
                    <Icon name="video" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Send Video of Sampling</Text>
                    <Text style={styles.actionDesc}>Record or upload a video</Text>
                </View>
                <Icon name="chevron-right" size={24} color={COLORS.label} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.info }]}>
                    <Icon name="user-check" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Send Surveyor / Witness</Text>
                    <Text style={styles.actionDesc}>Request manual inspection</Text>
                </View>
                <Icon name="chevron-right" size={24} color={COLORS.label} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('InterimUnloadingQualityReport')}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.success }]}>
                    <Icon name="activity" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Start Interim Quality Check</Text>
                    <Text style={styles.actionDesc}>Begin unloading process</Text>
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
                        {!selectedLoadingRecord ? (
                            <>
                                {renderStats()}
                                {renderTruckSearch()}
                            </>
                        ) : (
                            <>
                                {renderSelectedRecordCommodities()}
                                {renderUploadCard("Pre-claim Quality Report", "qualityReport")}
                                {renderUploadCard("Pre-claim Weight Scale Ticket", "weightTicket")}

                                <View style={styles.card}>
                                    <Text style={styles.label}>Remarks (Optional)</Text>
                                    <TextInput
                                        style={[styles.remarksInput, { height: 100, marginTop: 10 }]}
                                        placeholder="Add any pre-inspection remarks..."
                                        placeholderTextColor={COLORS.label}
                                        multiline={true}
                                        numberOfLines={4}
                                        value={remarks}
                                        onChangeText={setRemarks}
                                    />
                                </View>


                                <View style={{ marginTop: 10, marginBottom: 40 }}>
                                    <CustomButton
                                        title="Submit Details"
                                        onPress={handleSubmit}
                                        loading={submitLoading}
                                    />
                                </View>
                            </>
                        )}
                    </>
                ) : (
                    renderPostSubmitOptions()
                )}

            </ScrollView>

            {/* Video Modal remains similar but could be updated to dispatch independent update API */}
            <Modal
                visible={showVideoModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowVideoModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Upload Sampling Video</Text>
                            <TouchableOpacity onPress={() => setShowVideoModal(false)}>
                                <Icon name="x" size={24} color={COLORS.text} />
                            </TouchableOpacity>
                        </View>

                        {samplingVideo ? (
                            <View style={styles.videoPreviewBox}>
                                <Icon name="film" size={40} color={COLORS.primary} />
                                <Text style={styles.videoName}>{samplingVideo.name || 'Video Recorded'}</Text>
                                <TouchableOpacity style={styles.removeVideoBtn} onPress={removeVideo}>
                                    <Text style={{ color: COLORS.error, ...FONTS.fontSm, fontWeight: 'bold' }}>Remove Selection</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity
                                style={styles.modalUploadBox}
                                onPress={() => handlePickVideo(true)}
                            >
                                <View style={styles.iconCircle}>
                                    <Icon name="video" size={30} color={COLORS.primary} />
                                </View>
                                <Text style={{ ...FONTS.font, color: COLORS.title, marginTop: 15, fontWeight: '600' }}>Record Video</Text>
                                <Text style={{ ...FONTS.fontSm, color: COLORS.label, marginTop: 5 }}>Tap to open camera</Text>
                            </TouchableOpacity>
                        )}

                        <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 20 }}>
                            <View style={{ flex: 1, height: 1, backgroundColor: '#EEE' }} />
                            <Text style={{ marginHorizontal: 10, color: COLORS.label, ...FONTS.fontSm }}>OR</Text>
                            <View style={{ flex: 1, height: 1, backgroundColor: '#EEE' }} />
                        </View>

                        <CustomButton
                            title={samplingVideo ? "Change from Gallery" : "Browse Gallery"}
                            btnLight
                            onPress={() => handlePickVideo(false)}
                        />
                        <View style={{ height: 15 }} />
                        <CustomButton
                            title={samplingVideo ? "Upload & Submit" : "Skip & Submit"}
                            onPress={() => setShowVideoModal(false)}
                        />
                    </View>
                </View>
            </Modal>
            {renderLoadingDetailsModal()}
            <CustomAlert
                visible={modalVisible}
                isSuccess={modalSuccess}
                message={modalMessage}
                onClose={handleCloseModal}
            />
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
    input: {
        flex: 1,
        ...FONTS.font,
        color: COLORS.title,
        height: '100%',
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
    suggestionsList: {
        marginTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    suggestionItem: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
        flexDirection: 'row',
        alignItems: 'center',
    },
    suggestionText: {
        ...FONTS.font,
        color: COLORS.title,
        fontWeight: '600',
    },
    selectedRecordCard: {
        marginTop: 20,
        backgroundColor: '#F0FDF4',
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: '#DCFCE7',
    },
    recordHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    recordTitle: {
        ...FONTS.h6,
        color: COLORS.success,
        marginLeft: 10,
        fontWeight: '700',
    },
    recordDetails: {
        gap: 8,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    detailLabel: {
        ...FONTS.fontSm,
        color: COLORS.label,
    },
    detailValue: {
        ...FONTS.fontSm,
        color: COLORS.title,
        fontWeight: '600',
    },
    uploadButtonsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    uploadBtn: {
        flex: 0.48,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 12,
    },
    uploadBtnText: {
        ...FONTS.font,
        marginLeft: 8,
        fontWeight: '600',
        color: COLORS.text,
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
    successMessage: {
        alignItems: 'center',
        padding: 30,
        backgroundColor: COLORS.white,
        borderRadius: 20,
        marginBottom: 25,
        elevation: 4,
    },
    successTitle: {
        ...FONTS.h3,
        color: COLORS.title,
        marginTop: 15,
        fontWeight: '700',
    },
    successDesc: {
        ...FONTS.font,
        color: COLORS.label,
        textAlign: 'center',
        marginTop: 10,
    },
    sectionTitle: {
        ...FONTS.h5,
        color: COLORS.title,
        marginBottom: 20,
        fontWeight: '700',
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
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        padding: 25,
        minHeight: 380,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },
    modalTitle: {
        ...FONTS.h5,
        color: COLORS.title,
        fontWeight: '700'
    },
    modalUploadBox: {
        height: 160,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: '#EEE',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
    },
    iconCircle: {
        height: 65,
        width: 65,
        borderRadius: 32.5,
        backgroundColor: COLORS.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    previewContainer: {
        marginBottom: 20,
    },
    previewItem: {
        width: 90,
        height: 90,
        borderRadius: 12,
        marginRight: 12,
        position: 'relative',
        backgroundColor: COLORS.white,
        elevation: 3,
    },
    previewImage: {
        width: '100%',
        height: '100%',
        borderRadius: 12,
    },
    removeBtn: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: COLORS.error,
        height: 24,
        width: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.white,
    },
    removeVideoBtn: {
        paddingVertical: 8,
        paddingHorizontal: 20,
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.errorLight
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
    commoditiesSection: {
        marginTop: 10,
    },
    commoditiesSectionHeader: {
        marginBottom: 12,
    },
    commoditiesCountLabel: {
        ...FONTS.fontXs,
        color: COLORS.label,
        fontWeight: '700',
        fontSize: 9,
        letterSpacing: 0.5,
        marginBottom: 8,
    },
    selectActionsRow: {
        flexDirection: 'row',
        gap: 8,
    },
    selectActionPill: {
        backgroundColor: COLORS.primaryLight,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    selectActionsText: {
        ...FONTS.fontXs,
        color: COLORS.primary,
        fontWeight: '700',
        fontSize: 11,
    },
    commodityItemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#EEE',
        backgroundColor: '#F9FAFB',
        marginBottom: 10,
    },
    commodityItemRowSelected: {
        borderColor: COLORS.primary,
        backgroundColor: '#F5F7FF',
    },
    commodityItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 8,
    },
    checkboxContainer: {
        width: 20,
        height: 20,
        borderRadius: 4,
        borderWidth: 1.5,
        borderColor: '#8A8A8F',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.white,
    },
    checkboxContainerSelected: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primary,
    },
    commodityIconWrapper: {
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: '#EEF2FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 12,
    },
    commodityIconWrapperSelected: {
        backgroundColor: COLORS.primaryLight,
    },
    commodityItemTitle: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 13,
    },
    commodityItemTitleSelected: {
        color: COLORS.primary,
    },
    commodityItemQty: {
        ...FONTS.fontXs,
        color: '#8A8A8F',
    },
    selectedBadge: {
        backgroundColor: COLORS.primaryLight,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    selectedBadgeText: {
        ...FONTS.fontXs,
        fontWeight: '700',
        color: COLORS.primary,
        fontSize: 9,
        textTransform: 'uppercase',
    },
});

export default PreUnloadingDetails;
