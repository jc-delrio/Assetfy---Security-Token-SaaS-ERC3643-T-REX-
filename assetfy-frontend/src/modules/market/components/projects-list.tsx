import ProjectGridCard from "@/modules/projects/components/project-grid-card";
import PageNavTools from "@/components/navigation/page-nav-tools";
import { FolderOpen, Loader2 } from "lucide-react";
import type { Project } from "@/types/project";
import type { Financing } from "@/types/financing";

type ProjectListProps = {
    projects: Project[];
    financings?: Financing[];
    color?: string;
    portal?: string;
    loading: boolean;
};

export default function ProjectsList({ projects, financings = [], color, portal, loading }: ProjectListProps) {
    return (
        <div className="flex justify-center flex-1">
            <div className="w-full max-w-7xl flex flex-col gap-6 p-6">
                <PageNavTools
                    title="Proyectos"
                    description="Visualiza el listado de proyectos y accede a su información"
                />

                {loading ? (
                    <div className="flex justify-center py-16">
                        <Loader2 className="animate-spin text-muted-foreground" />
                    </div>
                ) : projects.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <FolderOpen size={48} strokeWidth={1} className="text-neutral-300 mb-4" />
                        <p className="text-neutral-500 font-medium">No hay proyectos disponibles</p>
                        <p className="text-neutral-400 text-sm mt-1">Actualmente no hay proyectos activos en este portal</p>
                    </div>
                ) : (
                    <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-4 pb-6">
                        {projects.map((project) => {
                            const projectFinancing = financings.find((f) => f.asset_id === project.id);
                            return (
                                <ProjectGridCard
                                    key={project.symbol}
                                    color={color}
                                    portal={portal}
                                    financing={projectFinancing}
                                    {...project}
                                />
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
