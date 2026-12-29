import { useCallback, useState } from 'react';
import {
    ContractLoadingsSummary,
    ContractPermissionSummary,
    fetchContractLoadingsSummary,
    fetchContractRoleAndPermissions,
} from '../services/contract/contractPermissions';

/**
 * Reusable hook to fetch and cache `/contract/:id/my-role` permissions & loading status.
 */
export function useContractPermissions() {
    const [checking, setChecking] = useState(false);
    const [roleSummary, setRoleSummary] = useState<ContractPermissionSummary | null>(null);
    const [loadingSummary, setLoadingSummary] = useState<ContractLoadingsSummary | null>(null);
    const [error, setError] = useState<string | null>(null);

    const checkContractPermissions = useCallback(async (
        contractId: number | string,
        options?: { includeLoadings?: boolean },
    ) => {
        setChecking(true);
        setError(null);
        try {
            const roleInfo = await fetchContractRoleAndPermissions(contractId);
            setRoleSummary(roleInfo);

            let loadingsInfo: ContractLoadingsSummary | null = null;
            if (options?.includeLoadings) {
                loadingsInfo = await fetchContractLoadingsSummary(contractId);
                setLoadingSummary(loadingsInfo);
            }

            return { roleInfo, loadingsInfo };
        } catch (err: any) {
            const msg = err?.response?.data?.message || err?.message || 'Failed to verify contract permissions.';
            setError(msg);
            throw err;
        } finally {
            setChecking(false);
        }
    }, []);

    return {
        checking,
        roleSummary,
        loadingSummary,
        error,
        checkContractPermissions,
    };
}

export default useContractPermissions;
