import React, { useState, useEffect, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getAmendRequestsRequest } from '../../../store/slices/contract/amendRequests/amendRequestsSlice';
import axiosInstance from '../../../services/api/axiosInstance';
import { AmendRequestUI } from './AmendRequest';
import { AmendRequestItem, ContractRecord } from './types';

export const AmendRequestContainer: React.FC = () => {
    const navigation = useNavigation<any>();
    const dispatch = useDispatch<any>();
    const [searchText, setSearchText] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [activeFilterTab, setActiveFilterTab] = useState('all');
    const [historyData, setHistoryData] = useState<ContractRecord[]>([]);
    const [isFetchingHistory, setIsFetchingHistory] = useState(false);

    useEffect(() => {
        if (activeFilterTab === 'history') {
            const fetchHistory = async () => {
                setIsFetchingHistory(true);
                try {
                    const res = await axiosInstance.get('/contract-amendment/contract/all');
                    if (res.data && res.data.success) {
                        setHistoryData(res.data.data || []);
                    }
                } catch (err) {
                    console.log("Error fetching history details", err);
                } finally {
                    setIsFetchingHistory(false);
                }
            };
            fetchHistory();
        }
    }, [activeFilterTab]);

    // Redux state
    const { amendRequests: apiAmendRequests, isLoading } = useSelector((state: any) => state.amendRequests);

    useEffect(() => {
        dispatch(getAmendRequestsRequest());
    }, [dispatch]);

    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getAmendRequestsRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Mapping Amend Requests dynamically from API response
    const amendRequests = useMemo<AmendRequestItem[]>(() => {
        const list = apiAmendRequests || [];
        return list.map((item: any, index: number) => {
            // Status formatting
            let status = item.my_status || item.status || "Pending Approval";
            if (typeof status === 'string') {
                if (status.toLowerCase() === "pending" || status.toLowerCase() === "pending approval" || status.toLowerCase() === "pending_approval" || status.toLowerCase() === "amendment pending") {
                    status = "Pending Approval";
                } else if (status.toLowerCase() === "approved" || status.toLowerCase() === "accepted") {
                    status = "Approved";
                } else if (status.toLowerCase() === "rejected") {
                    status = "Rejected";
                }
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

            const fields = item.fields || [];

            const priceField = fields.find((f: any) => f.field_name === 'price' || f.field_name === 'rate');
            const qtyField = fields.find((f: any) => f.field_name === 'quantity' || f.field_name === 'qty');

            const priceChanged = !!priceField;
            const originalPrice = priceField ? priceField.old_value : "—";
            const amendedPrice = priceField ? priceField.new_value : "—";

            const qtyChanged = !!qtyField;
            const originalQty = qtyField ? qtyField.old_value : "—";
            const amendedQty = qtyField ? qtyField.new_value : "—";

            return {
                id: item.amendment_id ? `Amendment #${item.amendment_id}` : `AR-2026-0${100 + index}`,
                amendment_id: item.amendment_id,
                contractId: item.contract_number || `CT-2026-0${index}`,
                contract_id: item.contract_id,
                seller: item.seller_entity || item.seller_name || "N/A",
                buyer: item.buyer_entity || item.buyer_name || "N/A",
                commodity: item.commodity_name || "N/A",
                status: status,
                originalPrice: originalPrice !== "—" ? `₹${originalPrice}` : "—",
                amendedPrice: amendedPrice !== "—" ? `₹${amendedPrice}` : "—",
                priceChanged: priceChanged,
                originalQty: originalQty,
                amendedQty: amendedQty,
                qtyChanged: qtyChanged,
                fields: fields,
                date: formattedDate,
                action_needed: item.action_needed,
                seller_status: item.seller_status || "pending",
                buyer_status: item.buyer_status || "pending",
                my_role: item.my_role || "seller",
                approval_deadline: item.approval_deadline,
            };
        });
    }, [apiAmendRequests]);

    const searchFilteredRequests = useMemo(() => {
        return amendRequests.filter(item =>
            item.id.toLowerCase().includes(searchText.toLowerCase()) ||
            item.contractId.toLowerCase().includes(searchText.toLowerCase()) ||
            item.seller.toLowerCase().includes(searchText.toLowerCase()) ||
            item.buyer.toLowerCase().includes(searchText.toLowerCase()) ||
            item.commodity.toLowerCase().includes(searchText.toLowerCase())
        );
    }, [amendRequests, searchText]);

    const stats = useMemo(() => {
        const total = searchFilteredRequests.length;
        const pending = searchFilteredRequests.filter(r => r.status === "Pending Approval").length;
        const approved = searchFilteredRequests.filter(r => r.status === "Approved").length;
        const rejected = searchFilteredRequests.filter(r => r.status === "Rejected").length;
        return { total, pending, approved, rejected };
    }, [searchFilteredRequests]);

    const filteredRequests = useMemo(() => {
        return searchFilteredRequests.filter(item => {
            if (activeFilterTab === 'pending') {
                return item.status === "Pending Approval";
            }
            if (activeFilterTab === 'approved') {
                return item.status === "Approved";
            }
            if (activeFilterTab === 'rejected') {
                return item.status === "Rejected";
            }
            return true;
        });
    }, [searchFilteredRequests, activeFilterTab]);

    const openModal = (request: any) => {
        navigation.navigate('AmendRequestDetails', { request });
    };

    return (
        <AmendRequestUI
            searchText={searchText}
            setSearchText={setSearchText}
            refreshing={refreshing}
            onRefresh={onRefresh}
            activeFilterTab={activeFilterTab}
            setActiveFilterTab={setActiveFilterTab}
            filteredRequests={filteredRequests}
            historyData={historyData}
            isFetchingHistory={isFetchingHistory}
            isLoading={isLoading}
            openModal={openModal}
            stats={stats}
            navigation={navigation}
        />
    );
};

export default AmendRequestContainer;
