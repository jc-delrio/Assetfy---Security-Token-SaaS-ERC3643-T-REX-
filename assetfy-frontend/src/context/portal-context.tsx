import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { getCompanyByPortal } from "@/services/supabase.service";
import type { Company } from "@/types/company";

interface PortalContextType {
    company: Company | null;
    loading: boolean;
}

const PortalContext = createContext<PortalContextType | undefined>(undefined);

export function PortalProvider({ children }: { children: ReactNode }) {
    const { portal } = useParams<{ portal: string }>();
    const [company, setCompany] = useState<Company | null>(null);
    const [loading, setLoading] = useState(true);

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

export function usePortal() {
    const context = useContext(PortalContext);
    if (context === undefined) {
        throw new Error("usePortal must be used within a PortalProvider");
    }
    return context;
}
