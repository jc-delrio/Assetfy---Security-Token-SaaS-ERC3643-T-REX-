// Contexto de Distribuciones
// Carga los reclamos de rendimientos (distribution_claims) del inversor autenticado
import { createContext, useState, useEffect, useCallback } from "react";
import { useUser } from "@/hooks/useUser";
import { getDistributionsByInvestor } from "@/services/supabase.service";
import type { DistributionClaim } from "@/types/distribution";

export interface DistributionContextType {
    distributions: DistributionClaim[];
    loading: boolean;
    refreshDistributions: () => Promise<void>;
}

export const DistributionContext = createContext<DistributionContextType | undefined>(undefined);

/**
 * @notice Proveedor que obtiene los reclamos de rendimientos del inversor y permite refrescarlos.
 */
export function DistributionProvider({ children }: { children: React.ReactNode }) {
    const { investor, company } = useUser();
    const [distributions, setDistributions] = useState<DistributionClaim[]>([]);
    const [loading, setLoading] = useState(true);

    const investorAddress = investor?.address;
    const companyId = company?.id;

    // @notice Obtiene los reclamos del inversor por su wallet (vacío si no hay inversor/empresa)
    const fetchDistributions = useCallback(async () => {
        if (!companyId || !investorAddress) {
            setDistributions([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const data = await getDistributionsByInvestor(investorAddress);
            setDistributions(data);
            console.log("Distributions updated:", data);
        } catch (error) {
            console.error("Error fetching distributions:", error);
        } finally {
            setLoading(false);
        }
    }, [investorAddress, companyId]);

    useEffect(() => {
        fetchDistributions();
    }, [fetchDistributions]);

    const refreshDistributions = useCallback(async () => {
        await fetchDistributions();
    }, [fetchDistributions]);

    return (
        <DistributionContext.Provider value={{ distributions, loading, refreshDistributions }}>
            {children}
        </DistributionContext.Provider>
    );
}