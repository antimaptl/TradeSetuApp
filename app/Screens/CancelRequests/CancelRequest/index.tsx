import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Animated, Dimensions, Easing } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getCancelRequestsRequest } from '../../../store/slices/contract/cancelRequests/cancelRequestsSlice';
import axiosInstance from '../../../services/api/axiosInstance';
import { CancelRequestUI } from './CancelRequest';
import { CancelRequestItem } from './types';

const { width } = Dimensions.get('window');

export const CancelRequestContainer: React.FC = () => {
    const navigation = useNavigation<any>();
    const dispatch = useDispatch<any>();
    const [searchText, setSearchText] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    // Modal state
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<CancelRequestItem | null>(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Acknowledge action states
    const [actionType, setActionType] = useState<'accepted' | 'rejected' | null>(null);
    const [remarks, setRemarks] = useState('');
    const [acknowledgeLoading, setAcknowledgeLoading] = useState(false);

    // Custom Alert state
    const [alertConfig, setAlertConfig] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'info',
        onConfirm: () => {}
    });

    // Redux state
    const { cancelRequests: apiCancelRequests, isLoading } = useSelector((state: any) => state.cancelRequests);

    useEffect(() => {
        dispatch(getCancelRequestsRequest());
    }, [dispatch]);

    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getCancelRequestsRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Mapping Cancel Requests dynamically from API response
    const cancelRequests = useMemo<CancelRequestItem[]>(() => {
        const list = apiCancelRequests || [];
        return list.map((item: any, index: number) => {
            // Status formatting
            let status = item.my_status || item.status || "Pending";
            if (typeof status === 'string') {
                if (status.toLowerCase() === "pending") status = "Pending";
                else if (status.toLowerCase() === "approved" || status.toLowerCase() === "accepted") status = "Approved";
                else if (status.toLowerCase() === "rejected") status = "Rejected";
            }

            const formattedDate = item.requested_at || item.created_at || item.createdAt
                ? new Date(item.requested_at || item.created_at || item.createdAt).toLocaleString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : "N/A";

            return {
                id: item.cancellation_id ? `Cancellation #${item.cancellation_id}` : `CR-2026-0${100 + index}`,
                cancellation_id: item.cancellation_id,
                contractId: item.contract_number || `CT-2026-0${index}`,
                contract_id: item.contract_id,
                seller: item.seller_entity || item.seller_name || "N/A",
                buyer: item.buyer_entity || item.buyer_name || "N/A",
                commodity: "N/A",
                price: "N/A",
                quantity: "N/A",
                status: status,
                cancellationAmount: "None",
                payableBy: "N/A",
                reason: item.cancellation_reason || item.reason || "N/A",
                date: formattedDate,
                action_needed: item.action_needed,
                seller_status: item.seller_status || "pending",
                buyer_status: item.buyer_status || "pending",
                contract_status: item.contract_status || "cancellation_requested",
                my_role: item.my_role || "seller",
            };
        });
    }, [apiCancelRequests]);

    const filteredRequests = useMemo(() => {
        return cancelRequests.filter(item =>
            item.id.toLowerCase().includes(searchText.toLowerCase()) ||
            item.contractId.toLowerCase().includes(searchText.toLowerCase()) ||
            item.seller.toLowerCase().includes(searchText.toLowerCase()) ||
            item.buyer.toLowerCase().includes(searchText.toLowerCase()) ||
            item.commodity.toLowerCase().includes(searchText.toLowerCase())
        );
    }, [cancelRequests, searchText]);

    const stats = useMemo(() => {
        const total = filteredRequests.length;
        const pending = filteredRequests.filter(r => r.status === "Pending").length;
        const approved = filteredRequests.filter(r => r.status === "Approved").length;
        const rejected = filteredRequests.filter(r => r.status === "Rejected").length;
        return { total, pending, approved, rejected };
    }, [filteredRequests]);

    const openModal = (request: CancelRequestItem) => {
        setSelectedRequest(request);
        setModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    };

    const closeModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setModalVisible(false);
            setSelectedRequest(null);
            setActionType(null);
            setRemarks('');
        });
    };

    const handleConfirmAcknowledge = async () => {
        if (!selectedRequest) return;
        if (actionType === 'rejected' && !remarks.trim()) {
            setAlertConfig({
                visible: true,
                title: "Required",
                message: "Please provide a reason for rejecting.",
                type: "warning",
                onConfirm: () => setAlertConfig(prev => ({ ...prev, visible: false }))
            });
            return;
        }

        try {
            setAcknowledgeLoading(true);
            const response = await axiosInstance.put('/contract-cancellation/acknowledge', {
                contract_id: selectedRequest.contract_id,
                action: actionType,
                remarks: remarks
            });

            if (response.data && response.data.success) {
                setAlertConfig({
                    visible: true,
                    title: "Success",
                    message: `Cancellation request has been successfully ${actionType === 'accepted' ? 'accepted' : 'rejected'}.`,
                    type: "success",
                    onConfirm: () => {
                        setAlertConfig(prev => ({ ...prev, visible: false }));
                        closeModal();
                        dispatch(getCancelRequestsRequest());
                    }
                });
            } else {
                setAlertConfig({
                    visible: true,
                    title: "Error",
                    message: response.data?.message || "Failed to update cancellation request.",
                    type: "error",
                    onConfirm: () => setAlertConfig(prev => ({ ...prev, visible: false }))
                });
            }
        } catch (err: any) {
            console.error("Error acknowledging cancellation request:", err);
            setAlertConfig({
                visible: true,
                title: "Error",
                message: err.response?.data?.message || err.message || "Something went wrong.",
                type: "error",
                onConfirm: () => setAlertConfig(prev => ({ ...prev, visible: false }))
            });
        } finally {
            setAcknowledgeLoading(false);
        }
    };

    return (
        <CancelRequestUI
            searchText={searchText}
            setSearchText={setSearchText}
            refreshing={refreshing}
            onRefresh={onRefresh}
            filteredRequests={filteredRequests}
            isLoading={isLoading}
            stats={stats}
            modalVisible={modalVisible}
            setModalVisible={setModalVisible}
            selectedRequest={selectedRequest}
            setSelectedRequest={setSelectedRequest}
            slideAnim={slideAnim}
            actionType={actionType}
            setActionType={setActionType}
            remarks={remarks}
            setRemarks={setRemarks}
            acknowledgeLoading={acknowledgeLoading}
            alertConfig={alertConfig}
            openModal={openModal}
            closeModal={closeModal}
            handleConfirmAcknowledge={handleConfirmAcknowledge}
            navigation={navigation}
        />
    );
};

export default CancelRequestContainer;
