// Contexto de Financiaciones
// Carga las financiaciones (rondas STO) asociadas a los proyectos cargados
import { createContext, useState, useEffect, useCallback } from "react";
import { getFinancings } from "@/services/supabase.service";
import { useProjects } from "@/hooks/useProjects";
import type { Financing } from "@/types/financing";

export interface FinancingContextType {
    financings: Financing[];
    loading: boolean;
    refreshFinancings: () => Promise<void>;
}

export const FinancingContext = createContext<FinancingContextType | undefined>(undefined);

/**
 * @notice Proveedor que obtiene las financiaciones de los proyectos actuales y permite refrescarlas.
 */
export function FinancingProvider({ children }: { children: React.ReactNode }) {
    const { projects } = useProjects();
    const [financings, setFinancings] = useState<Financing[]>([]);
    const [loading, setLoading] = useState(true);

    // @notice Obtiene las financiaciones de todos los proyectos cargados (vacío si no hay proyectos)
    const fetchFinancings = useCallback(async () => {
        if (projects.length === 0) {
            setFinancings([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const data = await getFinancings(projects.map(p => p.id));
            setFinancings(data);
            console.log("Financings updated:", data);
        } catch (error) {
            console.error("Error fetching financings:", error);
        } finally {
            setLoading(false);
        }
    }, [projects]);

    // Carga inicial al cambiar proyectos
    useEffect(() => {
        fetchFinancings();
    }, [fetchFinancings]);

    const refreshFinancings = useCallback(async () => {
        await fetchFinancings();
    }, [fetchFinancings]);

    return (
        <FinancingContext.Provider value={{ financings, loading, refreshFinancings }}>
            {children}
        </FinancingContext.Provider>
    );
}