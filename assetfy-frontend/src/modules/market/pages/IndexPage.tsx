import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Globe, Image, Loader2 } from "lucide-react";
import ProjectsList from "../components/projects-list";
import { getProjectsByCompanyId, getFinancings } from "@/services/supabase.service";
import { usePortalCompany } from "@/hooks/usePortalCompany";
import type { Project } from "@/types/project";
import type { Financing } from "@/types/financing";

export default function IndexPage() {
    const { company, loading: loadingCompany } = usePortalCompany();
    const [projects, setProjects] = useState<Project[]>([]);
    const [financings, setFinancings] = useState<Financing[]>([]);
    const [loadingProjects, setLoadingProjects] = useState(true);

    const loadProjects = useCallback(async () => {
        if (!company?.id) return;
        setLoadingProjects(true);
        try {
            const projectsData = await getProjectsByCompanyId(company.id, ["active", "financing"]);
            setProjects(projectsData);

            if (projectsData.length > 0) {
                const projectIds = projectsData.map((p) => p.id);
                const financingsData = await getFinancings(projectIds);
                setFinancings(financingsData);
            }
        } catch (error) {
            console.error("Error loading projects:", error);
        } finally {
            setLoadingProjects(false);
        }
    }, [company]);

    useEffect(() => {
        if (company) loadProjects();
    }, [company, loadProjects]);

    if (loadingCompany) {
        return (
            <div className="h-screen flex items-center justify-center">
                <div className="animate-pulse text-gray-400">Cargando portal...</div>
            </div>
        );
    }

    if (!company) {
        return (
            <div className="h-screen flex items-center justify-center">
                <div className="text-gray-500">No se encontró la empresa solicitada.</div>
            </div>
        );
    }

    if (loadingProjects) {
        return (
            <div className="h-screen flex items-center justify-center bg-neutral-50">
                <Loader2 className="animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-neutral-50">
            <div className="w-full flex justify-center lg:pt-12 pt-0 bg-linear-to-bl rounded-b-xl"
                style={{
                    background: `linear-gradient(to bottom right, ${company.color ?? 'var(--primary)'}40, ${company.color ?? 'var(--primary)'}1a)`
                }}
            >
                <div className="max-w-7xl w-full h-full grid grid-cols-12 items-end p-6 lg:gap-4 gap-8 rounded-xl">
                    <div className="lg:col-span-5 col-span-12 flex lg:flex-row flex-col lg:items-center items-start lg:gap-6 gap-4 transition-all">
                        <div>
                            <div className="flex items-center justify-center rounded-lg">
                                {company?.logo ? <img src={company.logo} className="object-cover" style={{ width: '100px', height: 'auto' }} alt="Company Logo" /> : <Image size={60} className="text-gray-200" />}
                            </div>
                        </div>

                        <div className="flex flex-col">
                            <p className="text-xl font-medium">{company?.name}</p>
                            {/*<p className="text-sm font-light">Assetfy es una plataforma que permite a otras empresas tokenizar activos reales de una forma sencilla y rápida.</p>*/}
                            <div className="flex items-center gap-2 mt-2">
                                <Globe size={16} strokeWidth={1.5} />
                                <p className="text-sm font-light capitalize">{company.country}</p>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-7 col-span-12 flex items-center lg:justify-end justify-center gap-2">
                        <Link to={`/company/${company.portal}/login`}>
                            <Button variant={"outline"} className="w-32">
                                Acceder
                            </Button>
                        </Link>
                        <Link to={`/company/${company.portal}/register`}>
                            <Button className="w-32"
                                style={{
                                    background: `${company.color ?? 'var(--foreground)'}`
                                }}
                            >
                                Registrarme
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Projects List */}
            <ProjectsList projects={projects} financings={financings} color={company?.color} loading={loadingProjects} />
        </div>
    )
}

