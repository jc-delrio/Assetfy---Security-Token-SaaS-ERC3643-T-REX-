// Contexto de Portal
// Carga los datos públicos de la empresa a partir del slug de portal de la URL
// (usado en las pantallas públicas: marketplace, login y registro del inversor)
import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { getCompanyByPortal } from "@/services/supabase.service";
import type { Company } from "@/types/company";
import { useBrandColor } from "@/hooks/useBrandColor";

interface PortalContextType {
    company: Company | null;
    loading: boolean;
}

const PortalContext = createContext<PortalContextType | undefined>(undefined);

/**
 * @notice Proveedor que resuelve la empresa según el slug de portal de la URL
 * y aplica su color corporativo a las pantallas públicas.
 */
export function PortalProvider({ children }: { children: ReactNode }) {
    const { portal } = useParams<{ portal: string }>();
    const [company, setCompany] = useState<Company | null>(null);
    const [loading, setLoading] = useState(true);

    // Aplica el color corporativo del portal a las pantallas públicas
    useBrandColor(company?.color);

    useEffect(() => {
        const loadPortalData = async () => {
            if (!portal) {
                setLoading(false);
                return;
            }
            setLoading(true);
            try {
                const companyData = await getCompanyByPortal(portal);
                setCompany(companyData);
            } catch (error) {
                console.error("Error loading portal data:", error);
                setCompany(null);
            } finally {
                setLoading(false);
            }
        };

        loadPortalData();
    }, [portal]);

    return (
        <PortalContext.Provider value={{ company, loading }}>
            {children}
        </PortalContext.Provider>
    );
}

// @notice Hook de acceso al contexto de portal (debe usarse dentro de un PortalProvider)
export function usePortal() {
    const context = useContext(PortalContext);
    if (context === undefined) {
        throw new Error("usePortal must be used within a PortalProvider");
    }
    return context;
}
