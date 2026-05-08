import ProjectGridCard from "@/modules/projects/components/project-grid-card";
import PageNavTools from "@/components/navigation/page-nav-tools";
import { Loader2 } from "lucide-react";
import type { Project } from "@/types/project";

type ProjectListProps = {
    projects: Project[];
    color?: string;
    portal?: string;
    loading: boolean;
};

export default function ProjectsList({ projects, color, portal, loading }: ProjectListProps) {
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
                ) :
                    <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-4 pb-6">
                        {projects.map((project) => (
                            <ProjectGridCard key={project.symbol} color={color} portal={portal} {...project} />
                        ))}
                    </div>
                }
            </div>
        </div>
    )
}
