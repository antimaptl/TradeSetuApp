export interface CancelRequestItem {
    id: string;
    cancellation_id: string | number;
    contractId: string;
    contract_id: string | number;
    seller: string;
    buyer: string;
    commodity: string;
    price: string;
    quantity: string;
    status: string;
    cancellationAmount: string;
    payableBy: string;
    reason: string;
    date: string;
    action_needed: boolean;
    seller_status: string;
    buyer_status: string;
    contract_status: string;
    my_role: string;
}

export interface CancelRequestUIProps {
    searchText: string;
    setSearchText: (text: string) => void;
    refreshing: boolean;
    onRefresh: () => void;
    filteredRequests: CancelRequestItem[];
    isLoading: boolean;
    stats: {
        total: number;
        pending: number;
        approved: number;
        rejected: number;
    };
    modalVisible: boolean;
    setModalVisible: (visible: boolean) => void;
    selectedRequest: CancelRequestItem | null;
    setSelectedRequest: (request: CancelRequestItem | null) => void;
    slideAnim: any;
    actionType: 'accepted' | 'rejected' | null;
    setActionType: (type: 'accepted' | 'rejected' | null) => void;
    remarks: string;
    setRemarks: (text: string) => void;
    acknowledgeLoading: boolean;
    alertConfig: {
        visible: boolean;
        title: string;
        message: string;
        type: string;
        onConfirm: () => void;
    };
    openModal: (request: CancelRequestItem) => void;
    closeModal: () => void;
    handleConfirmAcknowledge: () => Promise<void>;
    navigation: any;
}
