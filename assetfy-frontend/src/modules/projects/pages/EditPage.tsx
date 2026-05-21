import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link, useParams, Navigate } from "react-router-dom";
import FormCard from "@/components/ui/form-card";
import { EditProjectForm } from "../forms/edit-project-form";
import { useProjects } from "@/hooks/useProjects";

export default function EditPage() {
    const { id } = useParams<{ id: string }>();
    const { projects, loading } = useProjects();

    const project = projects.find((p) => p.id === id);

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-64">
                    <p className="text-neutral-500">Cargando proyecto...</p>
                </div>
            </DashboardLayout>
        );
    }

    if (!project) {
        return <Navigate to="/projects" replace />;
    }

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                <div className="w-full flex md:flex-row flex-col md:items-center items-start justify-between md:gap-0 gap-4">
                    <div className="flex items-center gap-3">
                        <Link to={`/projects/${project.id}`}>
                            <Button variant={"outline"} size={"icon-xl"}>
                                <ArrowLeft />
                            </Button>
                        </Link>

                        <div className="flex flex-col">
                            <p className="font-medium">Editar proyecto</p>
                        </div>
                    </div>
                </div>

                <FormCard
                    title="Proyecto"
                    description="Modifica la información del proyecto"
                >
                    <EditProjectForm project={project} />
                </FormCard>
            </div>
        </DashboardLayout>
    );
}
