import { useState, useEffect } from "react";
import { useParams, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Globe, Image, Loader2 } from "lucide-react";
import ProjectsList from "../components/projects-list";
import { Link } from "react-router-dom";
import { getCompanyByPortal, getProjectsByCompanyId } from "@/services/supabase.service";
import type { Company } from "@/types/company";
import type { Project } from "@/types/project";

export default function IndexPage() {
    const { portal } = useParams<{ portal: string }>();
    const [company, setCompany] = useState<Company | null>(null);
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!portal) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                const companyData = await getCompanyByPortal(portal);
                setCompany(companyData);
                const projectsData = await getProjectsByCompanyId(companyData.id, ["financing", "active"]);
                setProjects(projectsData);
            } catch {
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [portal]);

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-neutral-50">
                <Loader2 className="animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error || !company) {
        return <Navigate to="/not-found" replace />;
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
                            <div className="lg:w-24 w-20 lg:h-24 h-20 flex items-center justify-center rounded-lg bg-white">
                                {company.logo ? <img src={company.logo} className="w-2/3" alt="Company Logo" /> : <Image size={24} className="text-gray-200" />}
                            </div>
                        </div>

                        <div className="flex flex-col">
                            <p className="text-xl font-medium">{company.name}</p>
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

            <ProjectsList projects={projects} color={company.color} portal={company.portal} loading={false} />
        </div>
    )
}
