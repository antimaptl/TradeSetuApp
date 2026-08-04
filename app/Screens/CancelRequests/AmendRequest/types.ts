export interface RevisionField {
    field_name: string;
    old_value: any;
    new_value: any;
}

export interface AmendRequestItem {
    id: string;
    amendment_id: string | number;
    contractId: string;
    contract_id: string | number;
    seller: string;
    buyer: string;
    commodity: string;
    price: string;
    quantity: string;
    status: string;
    originalPrice: string;
    amendedPrice: string;
    priceChanged: boolean;
    originalQty: string | number;
    amendedQty: string | number;
    qtyChanged: boolean;
    fields: RevisionField[];
    date: string;
    action_needed?: boolean;
    seller_status: string;
    buyer_status: string;
    my_role: string;
    approval_deadline?: string;
}

export interface AmendmentRecord {
    id: string | number;
    amendment_number?: number;
    requested_at?: string;
    approval_deadline?: string;
    status?: string;
    fields?: RevisionField[];
    seller_status?: string;
    buyer_status?: string;
}

export interface ContractRecord {
    contract_id: string | number;
    contract_number: string;
    amendments: AmendmentRecord[];
}

export interface AmendRequestUIProps {
    searchText: string;
    setSearchText: (text: string) => void;
    refreshing: boolean;
    onRefresh: () => void;
    activeFilterTab: string;
    setActiveFilterTab: (tab: string) => void;
    filteredRequests: AmendRequestItem[];
    historyData: ContractRecord[];
    isFetchingHistory: boolean;
    isLoading: boolean;
    openModal: (request: any) => void;
    stats: {
        total: number;
        pending: number;
        approved: number;
        rejected: number;
    };
    navigation: any;
}
