import ProjectGridCard from "@/modules/projects/components/project-grid-card";
import PageNavTools from "@/components/navigation/page-nav-tools";

export default function ProjectsList() {
    return (
        <div className="flex justify-center flex-1">
            <div className="w-full max-w-7xl flex flex-col gap-6 p-6">
                <PageNavTools
                    title="Proyectos"
                    description="Visualiza el listado de proyectos y accede a su información"
                />

                <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-4 pb-6">
                    <ProjectGridCard />
                    <ProjectGridCard />
                    <ProjectGridCard />
                    <ProjectGridCard />
                </div>
            </div>
        </div>
    )
}
