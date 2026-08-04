export interface RevisionField {
    field_name: string;
    old_value: any;
    new_value: any;
}

export interface AmendRequest {
    id: string;
    amendment_id: string | number;
    contract_id: string | number;
    contractId: string;
    status: string;
    date: string;
    approval_deadline?: string;
    seller_status?: string;
    buyer_status?: string;
    my_role?: string;
    action_needed?: boolean;
    fields?: RevisionField[];
    originalPrice?: string | number;
    amendedPrice?: string | number;
    originalQty?: string | number;
    amendedQty?: string | number;
    contract_status?: string;
    seller?: string;
    buyer?: string;
}

export interface CommodityDetail {
    commodity_name?: string;
    price?: number | string;
    price_unit?: string;
    commodity_variety_name?: string;
    commodity_subcategory_name?: string;
    quantity?: number | string;
    quantity_unit?: string;
    quantity_tolerance?: number;
}

export interface ApiContractDetails {
    id: string | number;
    quantity_quality_final_at?: string;
    payment_term?: string;
    others_terms?: string;
    seller_name?: string;
    seller_representative_name?: string;
    seller_broker_name?: string;
    seller_brokerage_amount?: string | number;
    seller_brokerage_amount_unit?: string;
    buyer_name?: string;
    buyer_representative_name?: string;
    buyer_broker_name?: string;
    buyer_brokerage_amount?: string | number;
    buyer_brokerage_amount_unit?: string;
    commodityDetails?: CommodityDetail[];
    delivery_period_from?: string;
    delivery_period_to?: string;
    delivery_basis?: string;
    transportation_by?: string;
    origin?: string;
    destination?: string;
}
