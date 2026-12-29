import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image, Modal, Alert, Platform, Linking, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../layout/Header';
import { COLORS, FONTS } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useDispatch, useSelector } from 'react-redux';
import { submitSellerResponseRequest, submitPreUnloadingSellerResponseRequest, uploadSamplingVideoRequest, resetUnloadingState } from '../../store/slices/LoadingAndUnloading/Unloading/unloadingSlice';
import CustomAlert from '../../components/Modal/CustomAlert';
import { getContractMyRoleRequest, resetContractDetails } from '../../store/slices/contract/contractDetails/contractDetailsSlice';
import ImagePicker from 'react-native-image-crop-picker';
import { BASE_URL } from '../../services/api/axiosInstance';

const UnloadingDetails = ({ route, navigation }) => {
    const dispatch = useDispatch();

    const { allUnloadings = [], submitLoading, success, error, message } = useSelector((state) => state.unloading);
    const { user } = useSelector((state) => state.auth);
    const { myRole } = useSelector((state) => state.contractDetails);

    const unloadingRecord = allUnloadings.find(u => u.id === route.params?.unloadingRecord?.id) || route.params?.unloadingRecord || {};

    console.log("=== UNLOADING DETAILS SCREEN DATA SOURCE ===");
    console.log("unloadingRecord ID:", unloadingRecord?.id);
    console.log("unloadingRecord Object:", JSON.stringify(unloadingRecord, null, 2));
    console.log("myRole Object:", JSON.stringify(myRole, null, 2));
    console.log("=============================================");

    const isSeller = myRole?.my_roles?.includes('seller') || user?.role?.toLowerCase() === 'seller';

    const [activeTab, setActiveTab] = useState('Overview');

    const [modalVisible, setModalVisible] = useState(false);
    const [modalSuccess, setModalSuccess] = useState(false);
    const [modalMessage, setModalMessage] = useState('');

    const [previewVisible, setPreviewVisible] = useState(false);
    const [previewUri, setPreviewUri] = useState('');
    const [previewTitle, setPreviewTitle] = useState('');

    const [confirmVisible, setConfirmVisible] = useState(false);
    const [confirmAction, setConfirmAction] = useState({ reportId: null, value: '', type: '' });

    const [videoModalVisible, setVideoModalVisible] = useState(false);
    const [isPreUnloadingVideo, setIsPreUnloadingVideo] = useState(true);
    const [selectedReportIdForVideo, setSelectedReportIdForVideo] = useState(null);

    const handleOpenVideoPicker = (isPre, reportId = null) => {
        setIsPreUnloadingVideo(isPre);
        setSelectedReportIdForVideo(reportId);
        setVideoModalVisible(true);
    };

    const handleSelectVideo = async (fromCamera) => {
        setVideoModalVisible(false);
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
                const formattedVideo = {
                    uri: uri,
                    type: result.mime || 'video/mp4',
                    name: `video_${Date.now()}.mp4`,
                };

                dispatch(uploadSamplingVideoRequest({
                    id: unloadingRecord.id,
                    reportId: selectedReportIdForVideo,
                    videoFile: formattedVideo,
                    isPreUnloading: isPreUnloadingVideo
                }));
            }
        } catch (error) {
            console.log("VideoPicker Error:", error);
        }
    };

    const initiateSellerResponse = (reportId, responseValue) => {
        setConfirmAction({ reportId, value: responseValue, type: 'interim' });
        setConfirmVisible(true);
    };

    const initiatePreUnloadingSellerResponse = (id, responseValue) => {
        setConfirmAction({ reportId: id, value: responseValue, type: 'pre_unloading' });
        setConfirmVisible(true);
    };

    const handlePreUnloadingSellerResponse = (responseValue) => {
        dispatch(submitPreUnloadingSellerResponseRequest({
            id: unloadingRecord.id,
            data: { response: responseValue }
        }));
    };

    const getReportStatusColor = (status) => {
        const lower = String(status || '').toLowerCase();
        if (lower.includes('accept')) return COLORS.success || '#2E7D32';
        if (lower.includes('surveyor') || lower.includes('stop')) return COLORS.danger || '#D32F2F';
        if (lower.includes('video')) return '#007AFF';
        if (lower.includes('pending') || lower.includes('awaiting')) return '#FFB020';
        return COLORS.primary;
    };

    const renderReportStatusBanner = (status) => {
        const lower = String(status || '').toLowerCase();
        let title = '';
        let icon = '';
        let bg = '';
        let color = '';
        
        if (lower.includes('surveyor')) {
            title = 'Surveyor / Witness Requested';
            icon = 'alert-triangle';
            bg = '#FFF0F0';
            color = COLORS.danger || '#D32F2F';
        } else if (lower.includes('stop')) {
            title = 'Stop Unloading Requested';
            icon = 'alert-triangle';
            bg = '#FFF0F0';
            color = COLORS.danger || '#D32F2F';
        } else if (lower.includes('accept')) {
            title = 'Accepted';
            icon = 'check-circle';
            bg = '#E6F7ED';
            color = COLORS.success || '#2E7D32';
        } else if (lower.includes('video_requested')) {
            title = 'Sampling Video Requested';
            icon = 'video';
            bg = '#EEF2FF';
            color = '#007AFF';
        } else if (lower.includes('video_uploaded')) {
            title = 'Sampling Video Uploaded';
            icon = 'upload-cloud';
            bg = '#EBF2FF';
            color = '#007AFF';
        } else {
            return null;
        }

        return (
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: bg,
                borderColor: color,
                borderWidth: 1,
                borderRadius: 8,
                padding: 12,
                marginTop: 15
            }}>
                <Feather name={icon} size={16} color={color} style={{ marginRight: 8 }} />
                <Text style={{ ...FONTS.fontBold, color: color, fontSize: 13 }}>{title}</Text>
            </View>
        );
    };

    const getDocumentUrl = (filePath) => {
        if (!filePath) return null;
        if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
            return filePath;
        }
        const baseUrlPart = BASE_URL.split('/api')[0];
        const cleanPath = filePath.startsWith('/') ? filePath : '/' + filePath;
        
        if (cleanPath.startsWith('/uploads/')) {
            return `${baseUrlPart}${cleanPath}`;
        }
        return `${baseUrlPart}/uploads${cleanPath}`;
    };

    const handleViewDocument = (title, file) => {
        const url = getDocumentUrl(file);
        if (url) {
            setPreviewTitle(title);
            setPreviewUri(url);
            setPreviewVisible(true);
        } else {
            Alert.alert("Error", "No document file path available to view.");
        }
    };

    const handleDownloadDocument = async (title, file) => {
        const url = getDocumentUrl(file);
        if (url) {
            try {
                const supported = await Linking.canOpenURL(url);
                if (supported) {
                    await Linking.openURL(url);
                } else {
                    Alert.alert("Error", "Cannot download or open this document URL.");
                }
            } catch (error) {
                console.error("Linking Error:", error);
                Alert.alert("Error", "An error occurred while opening the download link.");
            }
        } else {
            Alert.alert("Error", "No document file path available to download.");
        }
    };

    useEffect(() => {
        if (success) {
            setModalSuccess(true);
            setModalMessage(message || "Seller response submitted successfully");
            setModalVisible(true);
        }
        if (error) {
            setModalSuccess(false);
            const errStr = typeof error === 'string' ? error : (error.message || error.error || JSON.stringify(error));
            setModalMessage(errStr);
            setModalVisible(true);
        }
    }, [success, error, message]);

    useEffect(() => {
        if (unloadingRecord?.contract_id) {
            dispatch(getContractMyRoleRequest(unloadingRecord.contract_id));
        }
        return () => {
            dispatch(resetContractDetails());
        };
    }, [dispatch, unloadingRecord?.contract_id]);

    const handleCloseModal = () => {
        setModalVisible(false);
        dispatch(resetUnloadingState());
        dispatch(resetContractDetails());
        if (modalSuccess) {
            navigation.goBack();
        }
    };

    const handleSellerResponse = (reportId, responseValue) => {
        dispatch(submitSellerResponseRequest({
            id: unloadingRecord.id,
            reportId,
            data: { response: responseValue }
        }));
    };

    if (!unloadingRecord || Object.keys(unloadingRecord).length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <Header titleLeft leftIcon={'back'} title={'Unloading Details'} />
                <View style={styles.errorContainer}>
                    <Feather name="alert-triangle" size={48} color={COLORS.danger} />
                    <Text style={styles.errorText}>No unloading record details available.</Text>
                </View>
            </SafeAreaView>
        );
    }

    const tabs = ['Overview', 'Pre-Unloading', 'Interim', 'Post-Unloading', 'Reject'];

    // Extracting all field values
    const loadingObj = unloadingRecord.contractLoading || unloadingRecord.contract_loading;
    const contractNo = unloadingRecord.contract_number || loadingObj?.contract_number || 'N/A';
    const invoiceNo = loadingObj?.invoice_number || unloadingRecord.invoice_number || 'No Invoice';
    const truckNo = unloadingRecord.truck_no || loadingObj?.truck_no || 'N/A';
    const driverName = unloadingRecord.driver_name || loadingObj?.driver_name || 'N/A';
    const driverMobile = unloadingRecord.driver_mobile_no || loadingObj?.driver_mobile_no || 'N/A';
    const loadedQty = unloadingRecord.loaded_quantity || loadingObj?.loaded_quantity || '0.00';
    const destination = unloadingRecord.destination || loadingObj?.destination || 'Warehouse';
    const expectedArrival = loadingObj?.date_of_loading || unloadingRecord.createdAt || unloadingRecord.created_at;
    const status = unloadingRecord.unloading_status || unloadingRecord.status || 'Pending';

    // Sub-flow statuses
    const getPreUnloadingStatus = () => {
        if (unloadingRecord.pre_unloading_status) return unloadingRecord.pre_unloading_status;
        const preDetail = unloadingRecord.preUnloadingDetail || unloadingRecord.pre_unloading_details;
        if (!preDetail) return 'Not Filed';
        
        const response = preDetail.seller_response || preDetail.sellerResponse;
        if (!response) return 'Submitted';
        
        const map = {
            pending: 'Awaiting Seller Response',
            surveyor_witness_requested: 'Surveyor / Witness Requested',
            sampling_video_requested: 'Sampling Video Requested',
            sampling_video_uploaded: 'Sampling Video Uploaded',
            accepted: 'Accepted'
        };
        return map[response.toLowerCase()] || response;
    };

    const getInterimStatus = () => {
        if (unloadingRecord.interim_status) return unloadingRecord.interim_status;
        const reports = unloadingRecord.interimReports || unloadingRecord.interim_reports || [];
        if (reports.length === 0) return 'None';
        return `${reports.length} ${reports.length === 1 ? 'report' : 'reports'}`;
    };

    const getPostUnloadingStatus = () => {
        if (unloadingRecord.post_unloading_status) return unloadingRecord.post_unloading_status;
        const postDetail = unloadingRecord.postUnloadingDetail || unloadingRecord.post_unloading_details;
        if (!postDetail) return 'Not Filed';
        
        const statusOfClaim = postDetail.status_of_claim || postDetail.statusOfClaim;
        if (!statusOfClaim) return 'Submitted';
        
        const map = {
            pending: 'Awaiting Seller Response',
            accepted: 'Accepted',
            disputed: 'Disputed'
        };
        return map[statusOfClaim.toLowerCase()] || statusOfClaim;
    };

    const getRejectionStatus = () => {
        if (unloadingRecord.rejection_status) return unloadingRecord.rejection_status;
        const rejections = unloadingRecord.rejectedConsignments || unloadingRecord.rejected_consignments || [];
        if (rejections.length === 0) return 'None';
        return 'Consignment Rejected';
    };

    const preUnloadingStatus = getPreUnloadingStatus();
    const interimStatus = getInterimStatus();
    const postUnloadingStatus = getPostUnloadingStatus();
    const rejectionStatus = getRejectionStatus();

    const getStatusColor = (val) => {
        const lower = String(val).toLowerCase();
        if (lower.includes('accepted') || lower.includes('complete')) return COLORS.success;
        if (lower.includes('pending') || lower.includes('awaiting') || lower.includes('requested') || lower.includes('uploaded') || lower.includes('report')) return '#FFB020';
        if (lower.includes('not filed') || lower.includes('none')) return COLORS.label;
        if (lower.includes('rejected') || lower.includes('disputed')) return COLORS.danger;
        return COLORS.text;
    };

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

    // Helper to render card detail rows
    const renderCardDetailRow = (label, value) => (
        <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{label}</Text>
            <Text style={styles.detailValue}>{value}</Text>
        </View>
    );

    // Render tab views
    const renderOverview = () => {
        return (
            <ScrollView contentContainerStyle={styles.tabContentContainer} showsVerticalScrollIndicator={false}>
                
                {/* Basic Information */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Feather name="info" size={18} color={COLORS.primary} style={styles.cardHeaderIcon} />
                        <Text style={styles.cardTitle}>Basic Information</Text>
                    </View>
                    <View style={styles.cardDivider} />
                    {renderCardDetailRow('Contract No', contractNo)}
                    {renderCardDetailRow('Invoice No', invoiceNo)}
                    {renderCardDetailRow('Destination', destination)}
                    {renderCardDetailRow('Expected Arrival', formatDate(expectedArrival))}
                </View>

                {/* Loading Information */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Feather name="truck" size={18} color={COLORS.primary} style={styles.cardHeaderIcon} />
                        <Text style={styles.cardTitle}>Loading Information</Text>
                    </View>
                    <View style={styles.cardDivider} />
                    {renderCardDetailRow('Truck No', truckNo)}
                    {renderCardDetailRow('Driver', driverName)}
                    {renderCardDetailRow('Mobile', driverMobile)}
                    {renderCardDetailRow('Loaded Qty', loadedQty)}
                </View>

                {/* Request Summary */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Feather name="activity" size={18} color={COLORS.primary} style={styles.cardHeaderIcon} />
                        <Text style={styles.cardTitle}>Request Summary</Text>
                    </View>
                    <View style={styles.cardDivider} />
                    
                    {/* Pre-Unloading */}
                    <View style={styles.summaryItem}>
                        <Feather name="check-circle" size={16} color={COLORS.success} />
                        <View style={styles.summaryTextWrapper}>
                            <Text style={styles.summaryLabel}>Pre-Unloading Status</Text>
                            <Text style={[styles.summaryValue, { color: getStatusColor(preUnloadingStatus) }]}>{preUnloadingStatus}</Text>
                        </View>
                    </View>

                    {/* Interim */}
                    <View style={styles.summaryItem}>
                        <Feather name="file-text" size={16} color={COLORS.primary} />
                        <View style={styles.summaryTextWrapper}>
                            <Text style={styles.summaryLabel}>Interim Status</Text>
                            <Text style={[styles.summaryValue, { color: getStatusColor(interimStatus) }]}>{interimStatus}</Text>
                        </View>
                    </View>

                    {/* Post-Unloading */}
                    <View style={styles.summaryItem}>
                        <Feather name="archive" size={16} color={COLORS.primary} />
                        <View style={styles.summaryTextWrapper}>
                            <Text style={styles.summaryLabel}>Post-Unloading Status</Text>
                            <Text style={[styles.summaryValue, { color: getStatusColor(postUnloadingStatus) }]}>{postUnloadingStatus}</Text>
                        </View>
                    </View>

                    {/* Rejection */}
                    <View style={styles.summaryItem}>
                        <Feather name="slash" size={16} color={COLORS.danger} />
                        <View style={styles.summaryTextWrapper}>
                            <Text style={styles.summaryLabel}>Rejection Status</Text>
                            <Text style={[styles.summaryValue, { color: getStatusColor(rejectionStatus) }]}>{rejectionStatus}</Text>
                        </View>
                    </View>

                </View>

            </ScrollView>
        );
    };

    const renderDocumentSection = (title, file) => {
        if (!file) {
            return (
                <View style={styles.noFileCard}>
                    <Feather name="file" size={20} color={'#8A8A8F'} style={{ marginBottom: 6 }} />
                    <Text style={{ ...FONTS.fontSm, color: '#8A8A8F' }}>{title} not available</Text>
                </View>
            );
        }
        
        return (
            <View style={styles.fileCard}>
                <View style={styles.fileIconWrapper}>
                    <Feather name="file-text" size={20} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 13 }} numberOfLines={1}>
                        {title}
                    </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity activeOpacity={0.7} onPress={() => handleViewDocument(title, file)}>
                        <Text style={styles.docActionLink}>View</Text>
                    </TouchableOpacity>
                    <Text style={styles.docLinkDivider}>|</Text>
                    <TouchableOpacity activeOpacity={0.7} onPress={() => handleDownloadDocument(title, file)}>
                        <Text style={styles.docActionLink}>Download</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    const renderEmptyState = (iconName, title, description, badgeText, statusType = 'pending') => {
        let iconBg = '#EEF2FF';
        let iconColor = COLORS.primary;
        let badgeBg = '#EBF2FF';
        let badgeColor = COLORS.primary;
        
        if (statusType === 'success') {
            iconBg = '#E6F7ED';
            iconColor = COLORS.success;
            badgeBg = '#E6F7ED';
            badgeColor = COLORS.success;
        } else if (statusType === 'danger') {
            iconBg = '#FFF0F0';
            iconColor = COLORS.danger;
            badgeBg = '#FFF0F0';
            badgeColor = COLORS.danger;
        }

        return (
            <View style={styles.emptyContainer}>
                <View style={[styles.emptyIconCircleOuter, { backgroundColor: iconBg }]}>
                    <View style={styles.emptyIconCircleInner}>
                        <Feather name={iconName} size={30} color={iconColor} />
                    </View>
                </View>
                <Text style={styles.emptyTitle}>{title}</Text>
                <Text style={styles.emptySubtitle}>{description}</Text>
                {badgeText && (
                    <View style={[styles.emptyBadge, { backgroundColor: badgeBg }]}>
                        <Text style={[styles.emptyBadgeText, { color: badgeColor }]}>{badgeText}</Text>
                    </View>
                )}
            </View>
        );
    };

    const renderPreUnloading = () => {
        const detail = unloadingRecord.preUnloadingDetail || unloadingRecord.pre_unloading_details;
        const isFiled = preUnloadingStatus.toLowerCase() !== 'not filed' && detail;
        const responseVal = detail?.seller_response || detail?.sellerResponse || 'pending';
        const lowerResponse = responseVal.toLowerCase();
        const cardBorderColor = getReportStatusColor(responseVal);

        return (
            <ScrollView contentContainerStyle={styles.tabContentContainer} showsVerticalScrollIndicator={false}>
                {!isFiled ? (
                    renderEmptyState(
                        'file-text',
                        'No Pre-Unloading Details',
                        'Pre-unloading checklist and inspection reports have not been filed yet for this contract.',
                        'Awaiting Details',
                        'pending'
                    )
                ) : (
                    <>
                        {/* Pre-Unloading Section Header */}
                        <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: cardBorderColor }]}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <Text style={styles.cardTitle}>Pre-Unloading Details</Text>
                                <View style={{
                                    backgroundColor: 
                                        lowerResponse.includes('accept') ? '#E6F7ED' :
                                        lowerResponse.includes('surveyor') ? '#FFF0F0' :
                                        lowerResponse.includes('video_requested') ? '#EEF2FF' :
                                        lowerResponse.includes('video_uploaded') ? '#EBF2FF' :
                                        '#FFF7E6',
                                    paddingHorizontal: 8,
                                    paddingVertical: 3,
                                    borderRadius: 6
                                }}>
                                    <Text style={{
                                        ...FONTS.fontXs,
                                        fontWeight: '700',
                                        color: 
                                            lowerResponse.includes('accept') ? COLORS.success :
                                            lowerResponse.includes('surveyor') ? COLORS.danger :
                                            lowerResponse.includes('video') ? '#007AFF' :
                                            '#FFB020',
                                        fontSize: 9
                                    }}>
                                        {
                                            lowerResponse.includes('accept') ? 'Accepted' :
                                            lowerResponse.includes('surveyor') ? 'Surveyor / Witness Requested' :
                                            lowerResponse.includes('video_requested') ? 'Sampling Video Requested' :
                                            lowerResponse.includes('video_uploaded') ? 'Sampling Video Uploaded' :
                                            'Awaiting Seller Response'
                                        }
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.cardDivider} />
                            
                            <View style={styles.gridRow}>
                                <View style={styles.gridCol}>
                                    <Text style={styles.gridLabel}>Surveyor Sent</Text>
                                    <Text style={styles.gridValue}>
                                        {detail?.surveyor_witness_sent ? (detail.surveyor_witness_sent.toLowerCase() === 'yes' ? 'Yes' : 'No') : 'N/A'}
                                    </Text>
                                </View>
                                <View style={styles.gridCol}>
                                    <Text style={styles.gridLabel}>Accept Reports</Text>
                                    <Text style={styles.gridValue}>{detail?.accept_pre_loading_reports || 'N/A'}</Text>
                                </View>
                            </View>

                            <View style={styles.gridColFull}>
                                <Text style={styles.gridLabel}>Remarks</Text>
                                <Text style={styles.gridValue}>{detail?.remarks || 'N/A'}</Text>
                            </View>
                        </View>

                        <Text style={styles.sectionHeader}>Attached Documents</Text>
                        {renderDocumentSection('Pre-Claim Quality Report', detail?.pre_claim_quality_report)}
                        {renderDocumentSection('Pre-Claim Weight Scale Ticket', detail?.pre_claim_weight_scale_ticket)}

                        {renderReportStatusBanner(responseVal)}

                        {lowerResponse === 'sampling_video_requested' && !isSeller && (
                            <View style={{
                                backgroundColor: '#EBF2FF',
                                borderColor: '#007AFF',
                                borderWidth: 1,
                                borderRadius: 12,
                                padding: 16,
                                marginTop: 15,
                            }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                                    <Feather name="video" size={18} color="#007AFF" style={{ marginRight: 8 }} />
                                    <Text style={{ ...FONTS.fontBold, color: '#007AFF', fontSize: 14 }}>Seller requested a sampling video</Text>
                                </View>
                                <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginBottom: 12 }}>
                                    Upload the video so the seller can review.
                                </Text>
                                <TouchableOpacity
                                    onPress={() => handleOpenVideoPicker(true)}
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        alignSelf: 'flex-start',
                                        backgroundColor: COLORS.white,
                                        borderColor: '#007AFF',
                                        borderWidth: 1,
                                        paddingHorizontal: 12,
                                        paddingVertical: 8,
                                        borderRadius: 8
                                    }}
                                >
                                    <Feather name="upload" size={14} color="#007AFF" style={{ marginRight: 6 }} />
                                    <Text style={{ ...FONTS.fontBold, color: '#007AFF', fontSize: 12 }}>Choose Video</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        {(lowerResponse === 'pending' || lowerResponse === 'sampling_video_uploaded') && isSeller && (
                            <View style={{ marginTop: 15 }}>
                                <Text style={{ ...FONTS.fontXs, color: '#8A8A8F', fontWeight: '700', letterSpacing: 0.5, marginBottom: 8, textTransform: 'uppercase' }}>
                                    YOUR RESPONSE
                                </Text>
                                <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                                    <TouchableOpacity
                                        onPress={() => initiatePreUnloadingSellerResponse(unloadingRecord.id, 'surveyor_witness')}
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            backgroundColor: '#FFF0F0',
                                            borderColor: COLORS.danger,
                                            borderWidth: 1,
                                            paddingHorizontal: 12,
                                            paddingVertical: 6,
                                            borderRadius: 8,
                                        }}
                                    >
                                        <Feather name="slash" size={14} color={COLORS.danger} style={{ marginRight: 6 }} />
                                        <Text style={{ ...FONTS.fontBold, color: COLORS.danger, fontSize: 11 }}>Send Surveyor/Witness</Text>
                                    </TouchableOpacity>

                                    {lowerResponse !== 'sampling_video_uploaded' && (
                                        <TouchableOpacity
                                            onPress={() => initiatePreUnloadingSellerResponse(unloadingRecord.id, 'sampling_video')}
                                            style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                backgroundColor: '#EEF2FF',
                                                borderColor: '#007AFF',
                                                borderWidth: 1,
                                                paddingHorizontal: 12,
                                                paddingVertical: 6,
                                                borderRadius: 8,
                                            }}
                                        >
                                            <Feather name="video" size={14} color="#007AFF" style={{ marginRight: 6 }} />
                                            <Text style={{ ...FONTS.fontBold, color: '#007AFF', fontSize: 11 }}>Request Video</Text>
                                        </TouchableOpacity>
                                    )}

                                    <TouchableOpacity
                                        onPress={() => initiatePreUnloadingSellerResponse(unloadingRecord.id, 'accept')}
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            backgroundColor: '#E6F7ED',
                                            borderColor: COLORS.success,
                                            borderWidth: 1,
                                            paddingHorizontal: 12,
                                            paddingVertical: 6,
                                            borderRadius: 8,
                                        }}
                                    >
                                        <Feather name="check" size={14} color={COLORS.success} style={{ marginRight: 6 }} />
                                        <Text style={{ ...FONTS.fontBold, color: COLORS.success, fontSize: 11 }}>Accept</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                    </>
                )}
            </ScrollView>
        );
    };

    const renderInterim = () => {
        const reports = unloadingRecord.interimReports || unloadingRecord.interim_reports || [];
        const isCompleted = interimStatus.toLowerCase().includes('filed') || interimStatus.toLowerCase().includes('complete') || reports.length > 0;
        
        return (
            <ScrollView contentContainerStyle={styles.tabContentContainer} showsVerticalScrollIndicator={false}>
                {reports.length === 0 ? (
                    renderEmptyState(
                        'activity',
                        'No Interim Reports',
                        'No mid-transit or interim quality monitoring reports have been submitted for this consignment.',
                        'No Data Available',
                        'pending'
                    )
                ) : (
                    <>
                        {/* Interim Section Header */}
                        <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: isCompleted ? COLORS.success : COLORS.primary }]}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <Text style={styles.cardTitle}>Interim Quality Details</Text>
                                <View style={{
                                    backgroundColor: isCompleted ? '#E6F7ED' : '#F5F5F5',
                                    paddingHorizontal: 8,
                                    paddingVertical: 3,
                                    borderRadius: 6
                                }}>
                                    <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: isCompleted ? COLORS.success : '#8A8A8F', fontSize: 9 }}>
                                        {interimStatus}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.cardDivider} />
                            
                            <View style={styles.gridColFull}>
                                <Text style={styles.gridLabel}>Reports Filed Count</Text>
                                <Text style={styles.gridValue}>{reports.length.toString()}</Text>
                            </View>
                        </View>

                        <Text style={styles.sectionHeader}>Reports List</Text>
                        {reports.map((report, idx) => {
                            const responseVal = report.seller_response || report.sellerResponse || 'pending';
                            const lowerResponse = responseVal.toLowerCase();
                            const cardBorderColor = getReportStatusColor(responseVal);

                            return (
                                <View key={idx} style={[styles.card, { borderLeftWidth: 4, borderLeftColor: cardBorderColor }]}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Feather name="file" size={16} color={COLORS.primary} style={styles.cardHeaderIcon} />
                                            <Text style={{ ...FONTS.fontBold, color: COLORS.title }}>Report #{idx + 1}</Text>
                                        </View>
                                        <View style={{
                                            backgroundColor: 
                                                lowerResponse.includes('accept') ? '#E6F7ED' :
                                                lowerResponse.includes('stop') ? '#FFF0F0' :
                                                lowerResponse.includes('video_requested') ? '#EEF2FF' :
                                                lowerResponse.includes('video_uploaded') ? '#EBF2FF' :
                                                '#FFF7E6',
                                            paddingHorizontal: 8,
                                            paddingVertical: 3,
                                            borderRadius: 6
                                        }}>
                                            <Text style={{
                                                ...FONTS.fontXs,
                                                fontWeight: '700',
                                                color: 
                                                    lowerResponse.includes('accept') ? COLORS.success :
                                                    lowerResponse.includes('stop') ? COLORS.danger :
                                                    lowerResponse.includes('video') ? '#007AFF' :
                                                    '#FFB020',
                                                fontSize: 9
                                            }}>
                                                {
                                                    lowerResponse.includes('accept') ? 'Accepted' :
                                                    lowerResponse.includes('stop') ? 'Stop Unloading Requested' :
                                                    lowerResponse.includes('video_requested') ? 'Sampling Video Requested' :
                                                    lowerResponse.includes('video_uploaded') ? 'Sampling Video Uploaded' :
                                                    'Awaiting Seller Response'
                                                }
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={styles.cardDivider} />
                                    
                                    <View style={styles.gridRow}>
                                        <View style={styles.gridCol}>
                                            <Text style={styles.gridLabel}>Moisture</Text>
                                            <Text style={styles.gridValue}>{report.moisture || 'N/A'}</Text>
                                        </View>
                                        <View style={styles.gridCol}>
                                            <Text style={styles.gridLabel}>Refraction</Text>
                                            <Text style={styles.gridValue}>{report.refraction || 'N/A'}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.gridColFull}>
                                        <Text style={styles.gridLabel}>Remarks</Text>
                                        <Text style={styles.gridValue}>{report.remarks || 'N/A'}</Text>
                                    </View>

                                    {(report.interim_quality_report || report.interimQualityReport) && (
                                        <View style={{ marginTop: 12 }}>
                                            <Text style={{ ...FONTS.fontXs, color: '#8A8A8F', fontWeight: '700', letterSpacing: 0.5, marginBottom: 8, textTransform: 'uppercase' }}>
                                                ATTACHED DOCUMENT
                                            </Text>
                                            {renderDocumentSection('Interim Quality Report', report.interim_quality_report || report.interimQualityReport)}
                                        </View>
                                    )}

                                    {renderReportStatusBanner(responseVal)}

                                    {lowerResponse === 'sampling_video_requested' && !isSeller && (
                                        <View style={{
                                            backgroundColor: '#EBF2FF',
                                            borderColor: '#007AFF',
                                            borderWidth: 1,
                                            borderRadius: 12,
                                            padding: 16,
                                            marginTop: 15,
                                        }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                                                <Feather name="video" size={18} color="#007AFF" style={{ marginRight: 8 }} />
                                                <Text style={{ ...FONTS.fontBold, color: '#007AFF', fontSize: 14 }}>Seller requested a sampling video</Text>
                                            </View>
                                            <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginBottom: 12 }}>
                                                Upload the video so the seller can review.
                                            </Text>
                                            <TouchableOpacity
                                                onPress={() => handleOpenVideoPicker(false, report.id)}
                                                style={{
                                                    flexDirection: 'row',
                                                    alignItems: 'center',
                                                    alignSelf: 'flex-start',
                                                    backgroundColor: COLORS.white,
                                                    borderColor: '#007AFF',
                                                    borderWidth: 1,
                                                    paddingHorizontal: 12,
                                                    paddingVertical: 8,
                                                    borderRadius: 8
                                                }}
                                            >
                                                <Feather name="upload" size={14} color="#007AFF" style={{ marginRight: 6 }} />
                                                <Text style={{ ...FONTS.fontBold, color: '#007AFF', fontSize: 12 }}>Choose Video</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}

                                    {(lowerResponse === 'pending' || lowerResponse === 'sampling_video_uploaded') && isSeller && (
                                        <View style={{ marginTop: 12 }}>
                                            <Text style={{ ...FONTS.fontXs, color: '#8A8A8F', fontWeight: '700', letterSpacing: 0.5, marginBottom: 8, textTransform: 'uppercase' }}>
                                                YOUR RESPONSE
                                            </Text>
                                            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                                                <TouchableOpacity
                                                    onPress={() => initiateSellerResponse(report.id, 'stop_unloading')}
                                                    style={{
                                                        flexDirection: 'row',
                                                        alignItems: 'center',
                                                        backgroundColor: '#FFF0F0',
                                                        borderColor: COLORS.danger,
                                                        borderWidth: 1,
                                                        paddingHorizontal: 12,
                                                        paddingVertical: 6,
                                                        borderRadius: 8,
                                                    }}
                                                >
                                                    <Feather name="slash" size={14} color={COLORS.danger} style={{ marginRight: 6 }} />
                                                    <Text style={{ ...FONTS.fontBold, color: COLORS.danger, fontSize: 11 }}>Stop Unloading</Text>
                                                </TouchableOpacity>

                                                {lowerResponse !== 'sampling_video_uploaded' && (
                                                    <TouchableOpacity
                                                        onPress={() => initiateSellerResponse(report.id, 'sampling_video')}
                                                        style={{
                                                            flexDirection: 'row',
                                                            alignItems: 'center',
                                                            backgroundColor: '#EEF2FF',
                                                            borderColor: '#007AFF',
                                                            borderWidth: 1,
                                                            paddingHorizontal: 12,
                                                            paddingVertical: 6,
                                                            borderRadius: 8,
                                                        }}
                                                    >
                                                        <Feather name="video" size={14} color='#007AFF' style={{ marginRight: 6 }} />
                                                        <Text style={{ ...FONTS.fontBold, color: '#007AFF', fontSize: 11 }}>Request Video</Text>
                                                    </TouchableOpacity>
                                                )}

                                                <TouchableOpacity
                                                    onPress={() => initiateSellerResponse(report.id, 'accept')}
                                                    style={{
                                                        flexDirection: 'row',
                                                        alignItems: 'center',
                                                        backgroundColor: '#E6F7ED',
                                                        borderColor: COLORS.success,
                                                        borderWidth: 1,
                                                        paddingHorizontal: 12,
                                                        paddingVertical: 6,
                                                        borderRadius: 8,
                                                    }}
                                                >
                                                    <Feather name="check" size={14} color={COLORS.success} style={{ marginRight: 6 }} />
                                                    <Text style={{ ...FONTS.fontBold, color: COLORS.success, fontSize: 11 }}>Accept</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    )}
                                </View>
                            );
                        })}

                        {/* Banner Status at Bottom */}
                        {isCompleted && (
                            <View style={styles.statusBannerCard}>
                                <Feather name="check-circle" size={20} color={COLORS.success} />
                                <View style={{ marginLeft: 12 }}>
                                    <Text style={styles.statusBannerTitle}>{interimStatus}</Text>
                                    <Text style={styles.statusBannerSubtitle}>Interim reporting complete.</Text>
                                </View>
                            </View>
                        )}
                    </>
                )}
            </ScrollView>
        );
    };

    const renderPostUnloading = () => {
        const detail = unloadingRecord.postUnloadingDetail || unloadingRecord.post_unloading_details;
        const isFiled = postUnloadingStatus.toLowerCase() !== 'not filed' && detail;
        const isCompleted = postUnloadingStatus.toLowerCase().includes('complete') || postUnloadingStatus.toLowerCase().includes('filed') || postUnloadingStatus.toLowerCase().includes('success');
        
        return (
            <ScrollView contentContainerStyle={styles.tabContentContainer} showsVerticalScrollIndicator={false}>
                {!isFiled ? (
                    renderEmptyState(
                        'clipboard',
                        'No Post-Unloading Details',
                        'Final post-unloading quality reports, weights, and scale tickets are not yet submitted.',
                        'Awaiting Details',
                        'pending'
                    )
                ) : (
                    <>
                        {/* Post-Unloading Details Card */}
                        <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: isCompleted ? COLORS.success : COLORS.primary }]}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <Text style={styles.cardTitle}>Post-Unloading Details</Text>
                                <View style={{
                                    backgroundColor: isCompleted ? '#E6F7ED' : '#F5F5F5',
                                    paddingHorizontal: 8,
                                    paddingVertical: 3,
                                    borderRadius: 6
                                }}>
                                    <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: isCompleted ? COLORS.success : '#8A8A8F', fontSize: 9 }}>
                                        {postUnloadingStatus}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.cardDivider} />
                            
                            <View style={styles.gridRow}>
                                <View style={styles.gridCol}>
                                    <Text style={styles.gridLabel}>Moisture Level</Text>
                                    <Text style={styles.gridValue}>{detail?.moisture || 'N/A'}</Text>
                                </View>
                                <View style={styles.gridCol}>
                                    <Text style={styles.gridLabel}>Refraction</Text>
                                    <Text style={styles.gridValue}>{detail?.refraction || 'N/A'}</Text>
                                </View>
                            </View>

                            <View style={styles.gridRow}>
                                <View style={styles.gridCol}>
                                    <Text style={styles.gridLabel}>Gross Weight</Text>
                                    <Text style={styles.gridValue}>{detail?.gross_weight || 'N/A'}</Text>
                                </View>
                                <View style={styles.gridCol}>
                                    <Text style={styles.gridLabel}>Tare Weight</Text>
                                    <Text style={styles.gridValue}>{detail?.tare_weight || 'N/A'}</Text>
                                </View>
                            </View>

                            <View style={styles.gridRow}>
                                <View style={styles.gridCol}>
                                    <Text style={styles.gridLabel}>Net Weight</Text>
                                    <Text style={styles.gridValue}>{detail?.net_weight || 'N/A'}</Text>
                                </View>
                                <View style={[styles.gridCol, { backgroundColor: 'transparent', borderColor: 'transparent', borderWidth: 0 }]} />
                            </View>

                            <View style={styles.gridColFull}>
                                <Text style={styles.gridLabel}>Remarks</Text>
                                <Text style={styles.gridValue}>{detail?.remarks || 'N/A'}</Text>
                            </View>
                        </View>

                        <Text style={styles.sectionHeader}>Attached Documents</Text>
                        {renderDocumentSection('Post-Unloading Quality Report', detail?.post_claim_quality_report || detail?.postQualityReport)}
                        {renderDocumentSection('Post-Unloading Weight Scale Ticket', detail?.post_claim_weight_scale_ticket || detail?.postWeightTicket)}

                        {/* Banner Status at Bottom */}
                        {isCompleted && (
                            <View style={styles.statusBannerCard}>
                                <Feather name="check-circle" size={20} color={COLORS.success} />
                                <View style={{ marginLeft: 12 }}>
                                    <Text style={styles.statusBannerTitle}>{postUnloadingStatus}</Text>
                                    <Text style={styles.statusBannerSubtitle}>Post-unloading step complete.</Text>
                                </View>
                            </View>
                        )}
                    </>
                )}
            </ScrollView>
        );
    };

    const renderReject = () => {
        const rejections = unloadingRecord.rejectedConsignments || unloadingRecord.rejected_consignments || [];
        
        return (
            <ScrollView contentContainerStyle={styles.tabContentContainer} showsVerticalScrollIndicator={false}>
                {rejections.length === 0 ? (
                    renderEmptyState(
                        'check-circle',
                        'No Rejections Registered',
                        'Great news! All consignments are clean and no rejections have been filed for this contract.',
                        'Consignment Clear',
                        'success'
                    )
                ) : (
                    <>
                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                                <Feather name="slash" size={18} color={COLORS.danger} style={styles.cardHeaderIcon} />
                                <Text style={[styles.cardTitle, { color: COLORS.danger }]}>Consignment Rejection Status</Text>
                            </View>
                            <View style={styles.cardDivider} />
                            {renderCardDetailRow('Status', rejectionStatus)}
                            {renderCardDetailRow('Rejections Filed Count', rejections.length.toString())}
                        </View>

                        <Text style={styles.sectionHeader}>Rejection Details</Text>
                        {rejections.map((rejection, idx) => (
                            <View key={idx} style={styles.card}>
                                <View style={styles.cardHeader}>
                                    <Feather name="alert-circle" size={16} color={COLORS.danger} style={styles.cardHeaderIcon} />
                                    <Text style={{ ...FONTS.fontBold, color: COLORS.danger }}>Rejection Entry #{idx + 1}</Text>
                                </View>
                                <View style={styles.cardDivider} />
                                {renderCardDetailRow('Reason', rejection.reason || 'N/A')}
                                {renderCardDetailRow('Quantity', rejection.quantity || 'N/A')}
                                {renderCardDetailRow('Remarks', rejection.remarks || 'N/A')}
                            </View>
                        ))}
                    </>
                )}
            </ScrollView>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header info */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Feather name="arrow-left" size={24} color={COLORS.title} />
                </TouchableOpacity>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16 }}>{contractNo}</Text>
                    <Text style={{ ...FONTS.fontSm, color: '#8A8A8F', marginTop: 2 }}>{truckNo} • {driverName}</Text>
                </View>
                <View style={[styles.statusBadge, { 
                    backgroundColor: status.toLowerCase() === 'completed' ? '#E6F7ED' : '#FFF7E6' 
                }]}>
                    <Text style={[styles.statusBadgeText, { 
                        color: status.toLowerCase() === 'completed' ? COLORS.success : '#FFB020' 
                    }]}>
                        {status.toUpperCase()}
                    </Text>
                </View>
            </View>

            {/* Horizontal Tabs bar */}
            <View style={styles.tabsContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScrollContent}>
                    {tabs.map((tab) => {
                        const isActive = activeTab === tab;
                        return (
                            <TouchableOpacity
                                key={tab}
                                activeOpacity={0.8}
                                onPress={() => setActiveTab(tab)}
                                style={[styles.tabItem, isActive && styles.activeTabItem]}
                            >
                                <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                                    {tab}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            {/* Tab Body */}
            <View style={{ flex: 1 }}>
                {activeTab === 'Overview' && renderOverview()}
                {activeTab === 'Pre-Unloading' && renderPreUnloading()}
                {activeTab === 'Interim' && renderInterim()}
                {activeTab === 'Post-Unloading' && renderPostUnloading()}
                {activeTab === 'Reject' && renderReject()}
            </View>
            <CustomAlert
                visible={modalVisible}
                isSuccess={modalSuccess}
                message={modalMessage}
                onClose={handleCloseModal}
            />
            <Modal
                visible={previewVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setPreviewVisible(false)}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.9)',
                    justifyContent: 'center',
                    alignItems: 'center'
                }}>
                    <View style={{
                        width: '100%',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingHorizontal: 20,
                        paddingTop: Platform.OS === 'ios' ? 50 : 20,
                        paddingBottom: 20,
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        zIndex: 10
                    }}>
                        <Text style={{ ...FONTS.fontBold, color: COLORS.white, fontSize: 16 }}>{previewTitle}</Text>
                        <TouchableOpacity 
                            onPress={() => setPreviewVisible(false)}
                            style={{
                                backgroundColor: 'rgba(255,255,255,0.2)',
                                width: 36,
                                height: 36,
                                borderRadius: 18,
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}
                        >
                            <Feather name="x" size={20} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>

                    <Image
                        source={{ uri: previewUri }}
                        style={{
                            width: '90%',
                            height: '70%',
                            resizeMode: 'contain',
                            borderRadius: 12
                        }}
                    />
                </View>
            </Modal>
            <Modal
                visible={confirmVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setConfirmVisible(false)}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 20
                }}>
                    <View style={{
                        backgroundColor: COLORS.white,
                        width: '100%',
                        borderRadius: 16,
                        padding: 20,
                        elevation: 5,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.25,
                        shadowRadius: 4
                    }}>
                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16, marginBottom: 12 }}>
                            Confirm Response
                        </Text>
                        
                        <Text style={{ ...FONTS.font, color: COLORS.text, marginBottom: 20, lineHeight: 20 }}>
                            {confirmAction.value === 'stop_unloading' && "Are you sure you want to request to STOP further unloading of the consignment?"}
                            {confirmAction.value === 'sampling_video' && "Are you sure you want to request a sampling video from the buyer?"}
                            {confirmAction.value === 'accept' && "Are you sure you want to accept this report?"}
                            {confirmAction.value === 'surveyor_witness' && "Are you sure you want to request to send your surveyor/witness to inspect the consignment?"}
                        </Text>

                        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
                            <TouchableOpacity
                                onPress={() => setConfirmVisible(false)}
                                style={{
                                    paddingHorizontal: 16,
                                    paddingVertical: 10,
                                    borderRadius: 8,
                                    backgroundColor: '#F3F4F6'
                                }}
                            >
                                <Text style={{ ...FONTS.fontBold, color: COLORS.text }}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => {
                                    setConfirmVisible(false);
                                    if (confirmAction.type === 'pre_unloading') {
                                        handlePreUnloadingSellerResponse(confirmAction.value);
                                    } else {
                                        handleSellerResponse(confirmAction.reportId, confirmAction.value);
                                    }
                                }}
                                style={{
                                    paddingHorizontal: 16,
                                    paddingVertical: 10,
                                    borderRadius: 8,
                                    backgroundColor: 
                                        confirmAction.value === 'stop_unloading' || confirmAction.value === 'surveyor_witness' ? COLORS.danger :
                                        confirmAction.value === 'sampling_video' ? '#007AFF' :
                                        COLORS.success
                                }}
                            >
                                <Text style={{ ...FONTS.fontBold, color: COLORS.white }}>Confirm</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
            <Modal
                visible={videoModalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setVideoModalVisible(false)}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 20
                }}>
                    <View style={{
                        backgroundColor: COLORS.white,
                        width: '100%',
                        maxWidth: 320,
                        borderRadius: 16,
                        padding: 20,
                        elevation: 5,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.25,
                        shadowRadius: 4,
                        alignItems: 'center'
                    }}>
                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16, marginBottom: 8, textAlign: 'center' }}>
                            Upload Sampling Video
                        </Text>
                        <Text style={{ ...FONTS.fontSm, color: '#8A8A8F', marginBottom: 20, textAlign: 'center', lineHeight: 18 }}>
                            Please choose how you would like to select the sampling video.
                        </Text>

                        <View style={{ flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginBottom: 20, gap: 15 }}>
                            <TouchableOpacity
                                onPress={() => handleSelectVideo(true)}
                                style={{
                                    flex: 1,
                                    alignItems: 'center',
                                    backgroundColor: '#FFF0F0',
                                    paddingVertical: 16,
                                    borderRadius: 12,
                                    borderColor: COLORS.danger,
                                    borderWidth: 1
                                }}
                            >
                                <View style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 20,
                                    backgroundColor: COLORS.danger,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    marginBottom: 8
                                }}>
                                    <Feather name="video" size={20} color={COLORS.white} />
                                </View>
                                <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 12 }}>Record Video</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => handleSelectVideo(false)}
                                style={{
                                    flex: 1,
                                    alignItems: 'center',
                                    backgroundColor: '#EEF2FF',
                                    paddingVertical: 16,
                                    borderRadius: 12,
                                    borderColor: '#007AFF',
                                    borderWidth: 1
                                }}
                            >
                                <View style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 20,
                                    backgroundColor: '#007AFF',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    marginBottom: 8
                                }}>
                                    <Feather name="image" size={20} color={COLORS.white} />
                                </View>
                                <Text style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 12 }}>From Gallery</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            onPress={() => setVideoModalVisible(false)}
                            style={{
                                width: '100%',
                                backgroundColor: '#F3F4F6',
                                paddingVertical: 12,
                                borderRadius: 10,
                                alignItems: 'center'
                            }}
                        >
                            <Text style={{ ...FONTS.fontBold, color: COLORS.text, fontSize: 13 }}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
            {submitLoading && (
                <View style={{
                    ...StyleSheet.absoluteFillObject,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 9999
                }}>
                    <View style={{
                        backgroundColor: COLORS.white,
                        padding: 24,
                        borderRadius: 16,
                        alignItems: 'center',
                        elevation: 5
                    }}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, marginTop: 15 }}>
                            Uploading Sampling Video...
                        </Text>
                        <Text style={{ ...FONTS.fontSm, color: '#8A8A8F', marginTop: 5 }}>
                            Please wait while we upload your video.
                        </Text>
                    </View>
                </View>
            )}
        </SafeAreaView>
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
        padding: 16,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
    },
    backBtn: {
        padding: 4,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 20,
    },
    statusBadgeText: {
        ...FONTS.fontXs,
        fontWeight: 'bold',
        fontSize: 10,
    },
    tabsContainer: {
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
    },
    tabsScrollContent: {
        paddingHorizontal: 8,
    },
    tabItem: {
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 3,
        borderBottomColor: 'transparent',
    },
    activeTabItem: {
        borderBottomColor: COLORS.primary,
    },
    tabText: {
        ...FONTS.font,
        color: '#8A8A8F',
        fontWeight: '600',
    },
    activeTabText: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    tabContentContainer: {
        padding: 16,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    cardHeaderIcon: {
        marginRight: 8,
    },
    cardTitle: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 14,
    },
    cardDivider: {
        height: 1,
        backgroundColor: '#F5F5F5',
        marginVertical: 12,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 6,
    },
    detailLabel: {
        ...FONTS.fontSm,
        color: '#8A8A8F',
    },
    detailValue: {
        ...FONTS.fontSm,
        color: COLORS.title,
        fontWeight: '600',
    },
    summaryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
    },
    summaryTextWrapper: {
        marginLeft: 12,
        flex: 1,
    },
    summaryLabel: {
        ...FONTS.fontXs,
        color: '#8A8A8F',
        fontWeight: '600',
    },
    summaryValue: {
        ...FONTS.fontSm,
        color: COLORS.title,
        fontWeight: '700',
        marginTop: 1,
    },
    sectionHeader: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 13,
        marginBottom: 12,
        marginTop: 4,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    fileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
    },
    fileIconWrapper: {
        height: 44,
        width: 44,
        borderRadius: 10,
        backgroundColor: COLORS.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    noFileCard: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderStyle: 'dashed',
        marginBottom: 12,
    },
    viewFileBtn: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: COLORS.primaryLight,
    },
    emptyTabContainer: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 30,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: COLORS.borderColor,
    },
    emptyContainer: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        paddingVertical: 48,
        paddingHorizontal: 24,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 10,
        elevation: 2,
        marginTop: 8,
    },
    emptyIconCircleOuter: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    emptyIconCircleInner: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 1,
    },
    emptyTitle: {
        ...FONTS.fontBold,
        color: COLORS.title,
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 6,
    },
    emptySubtitle: {
        ...FONTS.fontSm,
        color: '#8A8A8F',
        textAlign: 'center',
        lineHeight: 18,
        maxWidth: 260,
    },
    emptyBadge: {
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 20,
        marginTop: 16,
    },
    emptyBadgeText: {
        ...FONTS.fontXs,
        fontWeight: '700',
        fontSize: 10,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorText: {
        ...FONTS.font,
        color: COLORS.title,
        marginTop: 16,
        textAlign: 'center',
    },
    gridRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    gridCol: {
        flex: 0.48,
        backgroundColor: '#F9FAFB',
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    gridColFull: {
        flex: 1,
        backgroundColor: '#F9FAFB',
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: '#EEE',
        marginBottom: 12,
    },
    gridLabel: {
        ...FONTS.fontXs,
        color: '#8A8A8F',
        textTransform: 'uppercase',
        marginBottom: 4,
        fontWeight: '600',
    },
    gridValue: {
        ...FONTS.font,
        color: COLORS.title,
        fontWeight: '700',
    },
    statusBannerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E6F7ED',
        borderRadius: 12,
        padding: 16,
        marginTop: 16,
        borderWidth: 1,
        borderColor: '#DCFCE7',
    },
    statusBannerTitle: {
        ...FONTS.fontBold,
        color: COLORS.success,
        fontSize: 14,
    },
    statusBannerSubtitle: {
        ...FONTS.fontSm,
        color: '#8A8A8F',
        marginTop: 2,
    },
    docActionLink: {
        ...FONTS.fontSm,
        color: COLORS.primary,
        fontWeight: '600',
        paddingHorizontal: 4,
    },
    docLinkDivider: {
        color: '#EEE',
        marginHorizontal: 4,
    },
    emptyIconCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    emptyText: {
        ...FONTS.font,
        color: '#8A8A8F',
        textAlign: 'center',
    },
});

export default UnloadingDetails;
