// Contexto de Proyectos
// Carga y expone los proyectos (assets) de la empresa autenticada
import { createContext, useState, useEffect, useCallback } from "react";
import { getProjects } from "@/services/supabase.service";
import { useUser } from "@/hooks/useUser";
import type { Project } from "@/types/project";

export type ProjectContextType = {
    projects: Project[];
    loading: boolean;
    refreshProjects: () => Promise<void>;
}

export const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

/**
 * @notice Proveedor que obtiene los proyectos de la empresa y permite refrescarlos.
 */
export function ProjectProvider({ children }: { children: React.ReactNode }) {
    const { company } = useUser();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    // @notice Obtiene de Supabase los proyectos de la empresa actual
    const fetchProjects = useCallback(async () => {
        if (!company) return;
        setLoading(true);
        try {
            const data = await getProjects(company.id);
            setProjects(data);
            console.log("Projects updated:", data);
        } catch (error) {
            console.error("Error fetching projects:", error);
        } finally {
            setLoading(false);
        }
    }, [company]);

    // Carga inicial
    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    const refreshProjects = useCallback(async () => {
        await fetchProjects();
    }, [fetchProjects]);

    return (
        <ProjectContext.Provider value={{ projects, loading, refreshProjects }}>
            {children}
        </ProjectContext.Provider>
    );
}
