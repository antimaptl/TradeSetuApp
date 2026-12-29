// @ts-ignore
import axiosInstance from '../api/axiosInstance';
// @ts-ignore
import { getContractMyRoleApi } from '../api/contract/contractDetails/contractDetailsApi';

export interface ContractPermissionsMap {
    can_amend?: boolean;
    can_cancel?: boolean;
    can_create_loading?: boolean;
    can_create_invoice?: boolean;
    can_create_unloading?: boolean;
    can_create_cancellation_invoice?: boolean;
    can_raise_transport_request?: boolean;
    can_accept_transport_proposal?: boolean;
    can_counter_transport_proposal?: boolean;
    [key: string]: boolean | undefined;
}

export interface ContractRoleApiResponse {
    success?: boolean;
    contract_id?: number | string;
    contract_number?: string;
    contract_status?: string;
    my_company_id?: number | string;
    my_roles?: string[];
    role?: string;
    permissions?: ContractPermissionsMap;
}

export interface ContractPermissionSummary {
    raw: ContractRoleApiResponse;
    myRoles: string[];
    roleLabel: string;
    permissions: ContractPermissionsMap;
    isBroker: boolean;
    isSeller: boolean;
    isBuyer: boolean;
    canCancel: boolean;
    canAmend: boolean;
    canRaiseSettlement: boolean;
    canCreateLoading: boolean;
    canCreateUnloading: boolean;
}

export interface ContractLoadingsSummary {
    loadings: any[];
    totalLoadings: number;
    hasLoading: boolean;
}

/**
 * Normalizes `/contract/:id/my-role` response into consistent role booleans & permissions.
 */
export function parseContractRolePermissions(data?: ContractRoleApiResponse | null): ContractPermissionSummary {
    const raw: ContractRoleApiResponse = data || {};
    const rolesSource = Array.isArray(raw.my_roles)
        ? raw.my_roles
        : raw.role
            ? [raw.role]
            : [];

    const myRoles = rolesSource
        .filter((r): r is string => typeof r === 'string')
        .map((r) => r.trim().toLowerCase())
        .filter((r) => r.length > 0 && r !== 'none');

    const permissions: ContractPermissionsMap = raw.permissions || {};

    const isBroker = myRoles.includes('broker');
    const isSeller = myRoles.includes('seller');
    const isBuyer = myRoles.includes('buyer');

    const roleLabel = rolesSource.length > 0
        ? rolesSource.join(', ')
        : 'Your role';

    return {
        raw,
        myRoles,
        roleLabel,
        permissions,
        isBroker,
        isSeller,
        isBuyer,
        canCancel: isBroker && permissions.can_cancel === true,
        canAmend: isBroker && permissions.can_amend === true,
        canRaiseSettlement: isSeller || isBuyer,
        canCreateLoading: isSeller && permissions.can_create_loading === true,
        canCreateUnloading: isBuyer && permissions.can_create_unloading === true,
    };
}

/**
 * Fetches `/contract/:id/my-role` and returns parsed role & permission summary.
 */
export async function fetchContractRoleAndPermissions(
    contractId: number | string,
): Promise<ContractPermissionSummary> {
    const response = await getContractMyRoleApi(String(contractId));
    const data: ContractRoleApiResponse = response?.data || {};
    return parseContractRolePermissions(data);
}

/**
 * Fetches `/contract-loading/by-contract/:id` and safely normalizes nested `data.data` loading list & count.
 */
export async function fetchContractLoadingsSummary(
    contractId: number | string,
): Promise<ContractLoadingsSummary> {
    const response = await axiosInstance.get(`/contract-loading/by-contract/${contractId}`);
    const root = response?.data;
    const payload = root?.data ?? root;
    const loadings = Array.isArray(payload?.loadings)
        ? payload.loadings
        : Array.isArray(payload)
            ? payload
            : [];
    const parsedTotal = payload?.total_loadings !== undefined && payload?.total_loadings !== null
        ? Number(payload.total_loadings)
        : NaN;
    const totalLoadings = Number.isFinite(parsedTotal) ? parsedTotal : loadings.length;

    console.log('[CONTRACT LOADINGS SUMMARY]', {
        contractId,
        totalLoadings,
        loadingsCount: loadings.length,
        hasLoading: totalLoadings > 0 || loadings.length > 0,
    });

    return {
        loadings,
        totalLoadings,
        hasLoading: totalLoadings > 0 || loadings.length > 0,
    };
}
