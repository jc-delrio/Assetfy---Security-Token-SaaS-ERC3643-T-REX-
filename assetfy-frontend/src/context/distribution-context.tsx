import { createContext, useState, useEffect, useCallback } from "react";
import { useFinancings } from "@/hooks/useFinancings";
import { useUser } from "@/hooks/useUser";
import { supabase } from "@/services/supabase.service";
import type { Distribution } from "@/types/distribution";

export interface DistributionContextType {
    distributions: Distribution[];
    loading: boolean;
    refreshDistributions: () => Promise<void>;
}

export const DistributionContext = createContext<DistributionContextType | undefined>(undefined);

export function DistributionProvider({ children }: { children: React.ReactNode }) {
    const { financings } = useFinancings();
    const { user, role, investor, company } = useUser();
    const [distributions, setDistributions] = useState<Distribution[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchDistributions = useCallback(async () => {
        if (!user) {
            setDistributions([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from("distributions")
                .select("*");

            if (error) throw error;

            if (!data || data.length === 0) {
                setDistributions([]);
                return;
            }

            let filteredData = [];
            if (role === "investor" && investor?.address) {
                const investorAddr = investor.address.toLowerCase();
                filteredData = data.filter((dist: any) => {
                    const investorsList = (dist.investors || []).map((addr: string) => addr.toLowerCase());
                    return investorsList.includes(investorAddr);
                });
            } else if (role === "company" && company?.id) {
                filteredData = data.filter((dist: any) => dist.company_id === company.id);
            }

            const mappedDistributions: Distribution[] = filteredData.map((dist: any) => ({
                id: dist.id,
                company_id: dist.company_id,
                asset_id: dist.asset_id,
                investors: dist.investors || [],
                distributions: (dist.distributions || []).map((amt: string) => Number(BigInt(amt) / BigInt(10 ** 14)) / 10000),
                created_at: dist.created_at
            }));

            setDistributions(mappedDistributions);
        } catch (error) {
            console.error("Error fetching distributions:", error);
            setDistributions([]);
        } finally {
            setLoading(false);
        }
    }, [user, role, investor, company]);

    // Carga inicial al cambiar proyectos/usuario
    useEffect(() => {
        fetchDistributions();
    }, [fetchDistributions, financings]);

    const refreshDistributions = useCallback(async () => {
        await fetchDistributions();
    }, [fetchDistributions]);

    return (
        <DistributionContext.Provider value={{ distributions, loading, refreshDistributions }}>
            {children}
        </DistributionContext.Provider>
    );
}