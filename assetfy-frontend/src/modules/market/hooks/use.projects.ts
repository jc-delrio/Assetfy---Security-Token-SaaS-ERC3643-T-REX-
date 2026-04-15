import { useEffect, useState } from "react";
import { getProjectsByCompanyId } from "@/services/supabase.service";
import type { Project } from "@/modules/projects/types/project";

export function useProjects(companyId: string | undefined) {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!companyId) return;
        getProjectsByCompanyId(companyId)
            .then(setProjects)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [companyId]);

    return { projects, loading };
}