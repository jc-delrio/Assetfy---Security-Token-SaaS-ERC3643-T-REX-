import { Button } from "@/components/ui/button";
import { Globe, Image } from "lucide-react";
import ProjectsList from "../components/projects-list";
import { Link } from "react-router-dom";
import { useProjects } from "../hooks/use.projects";
import { useCompany } from "../hooks/use-company";

export default function IndexPage() {
    const { company, loadingCompany } = useCompany();
    const { projects, loading } = useProjects(company?.id);

    if (loadingCompany) return null;

    return (
        <div className="h-screen flex flex-col bg-neutral-50">
            <div className="w-full flex justify-center lg:pt-12 pt-0 bg-linear-to-bl rounded-b-xl"
                style={{
                    background: `linear-gradient(to bottom right, ${company?.color ?? 'var(--primary)'}40, ${company?.color ?? 'var(--primary)'}1a)`
                }}
            >
                <div className="max-w-7xl w-full h-full grid grid-cols-12 items-end p-6 lg:gap-4 gap-8 rounded-xl">
                    <div className="lg:col-span-5 col-span-12 flex lg:flex-row flex-col lg:items-center items-start lg:gap-6 gap-4 transition-all">
                        <div>
                            <div className="lg:w-24 w-20 lg:h-24 h-20 flex items-center justify-center rounded-lg bg-white">
                                {company?.logo ? <img src="/images/assetfy-logo.svg" className="w-2/3" alt="Company Logo" /> : <Image size={24} className="text-gray-200" />}
                            </div>
                        </div>
                        
                        <div className="flex flex-col">
                            <p className="text-xl font-medium">{company?.name}</p>
                            {/*<p className="text-sm font-light">Assetfy es una plataforma que permite a otras empresas tokenizar activos reales de una forma sencilla y rápida.</p>*/}
                            <div className="flex items-center gap-2 mt-2">
                                <Globe size={16} strokeWidth={1.5}/>
                                <p className="text-sm font-light capitalize">{company?.country}</p>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-7 col-span-12 flex items-center lg:justify-end justify-center gap-2">
                        <Link to={`/company/${company?.portal}/login`}>
                            <Button variant={"outline"} className="w-32">
                                Acceder
                            </Button>
                        </Link>
                        <Link to={`/company/${company?.portal}/register`}>
                            <Button className="w-32"
                                style={{
                                    background: `${company?.color ?? 'var(--foreground)'}`
                                }}
                            >
                                Registrarme
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Projects List */}
            <ProjectsList projects={projects} color={company?.color} loading={loading}/>
        </div>
    )
}
