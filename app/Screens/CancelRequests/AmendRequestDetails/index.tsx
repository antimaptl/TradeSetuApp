import React, { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { getAmendRequestsRequest } from '../../../store/slices/contract/amendRequests/amendRequestsSlice';
import axiosInstance from '../../../services/api/axiosInstance';
import { FONTS } from '../../../constants/theme';
import { AmendRequestDetailsUI } from './AmendRequestDetails';
import { AmendRequest, ApiContractDetails } from './types';

export const AmendRequestDetailsContainer: React.FC = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const dispatch = useDispatch<any>();

    const { request } = (route.params || {}) as { request?: AmendRequest };

    const [activeTab, setActiveTab] = useState<string>('revisions');
    const [apiContractDetails, setApiContractDetails] = useState<ApiContractDetails | null>(null);
    const [isFetchingDetails, setIsFetchingDetails] = useState<boolean>(false);
    const [refreshing, setRefreshing] = useState<boolean>(false);

    const onRefresh = async () => {
        setRefreshing(true);
        if (request && request.contract_id) {
            try {
                const res = await axiosInstance.get('/contract/details/all');
                if (res.data && Array.isArray(res.data)) {
                    const matched = res.data.find((c: any) => String(c.id) === String(request.contract_id));
                    setApiContractDetails(matched || null);
                }
            } catch (err) {
                console.log("Error refreshing contract details", err);
            }
        }
        setRefreshing(false);
    };

    // Acknowledge action states
    const [actionType, setActionType] = useState<'accepted' | 'rejected' | null>(null);
    const [confirmModalVisible, setConfirmModalVisible] = useState<boolean>(false);
    const [acknowledgeLoading, setAcknowledgeLoading] = useState<boolean>(false);

    // Custom Alert state
    const [alertConfig, setAlertConfig] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'info',
        onConfirm: () => { }
    });

    useEffect(() => {
        const fetchDetails = async () => {
            if (request && request.contract_id) {
                setIsFetchingDetails(true);
                try {
                    console.log("Fetching contract details from: /contract/details/all for contract_id:", request.contract_id);
                    const res = await axiosInstance.get('/contract/details/all');
                    if (res.data && Array.isArray(res.data)) {
                        const matched = res.data.find((c: any) => String(c.id) === String(request.contract_id));
                        setApiContractDetails(matched || null);
                    }
                } catch (err) {
                    console.log("Error fetching contract details", err);
                } finally {
                    setIsFetchingDetails(false);
                }
            }
        };

        fetchDetails();
    }, [request]);

    const handleConfirmAcknowledge = async (modalRemarks: string) => {
        if (!request) return;
        if (actionType === 'rejected' && !modalRemarks.trim()) {
            setAlertConfig({
                visible: true,
                title: "Required",
                message: "Please provide a reason for rejecting.",
                type: "warning",
                onConfirm: () => setAlertConfig(prev => ({ ...prev, visible: false }))
            });
            return;
        }

        // Hide confirm modal immediately to prevent overlap
        setConfirmModalVisible(false);

        try {
            setAcknowledgeLoading(true);
            const response = await axiosInstance.put(`/contract-amendment/${request.amendment_id}/respond`, {
                action: actionType,
                remarks: modalRemarks
            });

            if (response.data && response.data.success) {
                setAlertConfig({
                    visible: true,
                    title: "Success",
                    message: `Amendment request has been successfully ${actionType === 'accepted' ? 'accepted' : 'rejected'}.`,
                    type: "success",
                    onConfirm: () => {
                        setAlertConfig(prev => ({ ...prev, visible: false }));
                        dispatch(getAmendRequestsRequest());
                        navigation.goBack();
                    }
                });
            } else {
                setAlertConfig({
                    visible: true,
                    title: "Error",
                    message: response.data?.message || "Failed to respond to amendment request.",
                    type: "error",
                    onConfirm: () => {
                        setAlertConfig(prev => ({ ...prev, visible: false }));
                        dispatch(getAmendRequestsRequest());
                        navigation.goBack();
                    }
                });
            }
        } catch (err: any) {
            console.error("Error responding to amendment request:", err);
            setAlertConfig({
                visible: true,
                title: "Error",
                message: err.response?.data?.message || err.message || "Something went wrong.",
                type: "error",
                onConfirm: () => {
                    setAlertConfig(prev => ({ ...prev, visible: false }));
                    dispatch(getAmendRequestsRequest());
                    navigation.goBack();
                }
            });
        } finally {
            setAcknowledgeLoading(false);
        }
    };

    if (!request) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA', justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ ...FONTS.font }}>No amendment request selected.</Text>
            </SafeAreaView>
        );
    }

    return (
        <AmendRequestDetailsUI
            request={request}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            apiContractDetails={apiContractDetails}
            isFetchingDetails={isFetchingDetails}
            refreshing={refreshing}
            onRefresh={onRefresh}
            actionType={actionType}
            setActionType={setActionType}
            confirmModalVisible={confirmModalVisible}
            setConfirmModalVisible={setConfirmModalVisible}
            acknowledgeLoading={acknowledgeLoading}
            handleConfirmAcknowledge={handleConfirmAcknowledge}
            alertConfig={alertConfig}
        />
    );
};

export default AmendRequestDetailsContainer;
