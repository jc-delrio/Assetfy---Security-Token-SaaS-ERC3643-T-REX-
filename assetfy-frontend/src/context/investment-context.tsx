// Contexto de Inversiones
// Carga las inversiones del usuario autenticado a partir de las financiaciones cargadas
import { createContext, useState, useEffect, useCallback } from "react";
import { getInvestmentsByFinancingId } from "@/services/supabase.service";
import { useFinancings } from "@/hooks/useFinancings";
import { useUser } from "@/hooks/useUser";
import type { Investment } from "@/types/investment";

export interface InvestmentContextType {
    investments: Investment[];
    loading: boolean;
    refreshInvestments: () => Promise<void>;
}

export const InvestmentContext = createContext<InvestmentContextType | undefined>(undefined);

/**
 * @notice Proveedor que obtiene las inversiones del usuario actual y permite refrescarlas.
 */
export function InvestmentProvider({ children }: { children: React.ReactNode }) {
    const { financings } = useFinancings();
    const { user } = useUser();
    const [investments, setInvestments] = useState<Investment[]>([]);
    const [loading, setLoading] = useState(true);

    // @notice Obtiene las inversiones de las financiaciones cargadas y filtra solo las del usuario actual
    const fetchInvestments = useCallback(async () => {
        if (financings.length === 0) {
            setInvestments([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const data = await getInvestmentsByFinancingId(financings.map((f) => f.id));
            setInvestments(data.filter((i) => i.investor_id === user?.id));
            console.log("Investments updated:", data.filter((i) => i.investor_id === user?.id));
        } catch (error) {
            console.error("Error fetching investments:", error);
        } finally {
            setLoading(false);
        }
    }, [financings, user]);

    // Carga inicial al cambiar proyectos
    useEffect(() => {
        fetchInvestments();
    }, [fetchInvestments]);

    const refreshInvestments = useCallback(async () => {
        await fetchInvestments();
    }, [fetchInvestments]);

    return (
        <InvestmentContext.Provider value={{ investments, loading, refreshInvestments }}>
            {children}
        </InvestmentContext.Provider>
    );
}