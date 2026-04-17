import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getCompany } from "@/services/supabase.service";
import type { Company } from "@/modules/market/types/company";

export function useCompany() {
    const { portal } = useParams();
    const [company, setCompany] = useState<Company | null>(null);
    const [loadingCompany, setLoadingCompany] = useState(true);

    useEffect(() => {
        if (!portal) return;
        getCompany(portal)
            .then(setCompany)
            .catch(console.error)
            .finally(() => setLoadingCompany(false));
    }, [portal]);

    return { company, loadingCompany };
}