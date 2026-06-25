import { Building2, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProjectListCard from "../components/project-list-card";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { Link } from "react-router-dom";
import { useState } from "react";
import { useUser } from "@/hooks/useUser";
import PageNavTools from "@/components/navigation/page-nav-tools";
import type { Project } from "@/types/project";

type ProjectListProps = {
    projects: Project[];
    loading: boolean;
};

export default function ProjectList({ projects, loading }: ProjectListProps) {
    const { role, company } = useUser();

    const [statusFilter, setStatusFilter] = useState("all");
    const [typeFilter, setTypeFilter] = useState("all");

    const statusOptions = [
        { value: "all", label: "Todos" },
        { value: "draft", label: "Borrador", onlyCompany: true },
        { value: "active", label: "Activo" },
        { value: "financing", label: "En financiación" },
        { value: "paused", label: "Pausado" },
        { value: "completed", label: "Completado" },
        { value: "cancelled", label: "Cancelado", onlyCompany: true },
    ];

    const typeOptions = [
        { value: "all", label: "Todos" },
        { value: "realState", label: "Inmobiliario" },
        { value: "document", label: "Documento" },
    ];

    const filteredProjects = projects
        .filter((p) => !statusFilter || statusFilter === "all" || p.status === statusFilter)
        .filter((p) => !typeFilter || typeFilter === "all" || p.type === typeFilter);

    return (
        <div className="flex flex-col gap-4">
            <PageNavTools
                title="Proyectos"
                description={`Visualiza el listado de proyectos disponibles en ${company?.name}`}
            >
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full">
                        <span className="text-muted-foreground">Estado:</span>
                        <SelectValue placeholder="Estado" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            {statusOptions
                                .filter((option) => !option.onlyCompany || role === "company")
                                .map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))
                            }
                        </SelectGroup>
                    </SelectContent>
                </Select>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full">
                        <span className="text-muted-foreground">Tipo:</span>
                        <SelectValue placeholder="Tipo" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            {typeOptions
                                .map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))
                            }
                        </SelectGroup>
                    </SelectContent>
                </Select>

                {role === 'company' && (
                    <Link to="/projects/create">
                        <Button
                            focusColor={company?.color}
                        >
                            <Plus strokeWidth={2.5} />
                            Nuevo proyecto
                        </Button>
                    </Link>
                )}
            </PageNavTools>

            {loading ? (
                <div className="flex justify-center py-16">
                    <Loader2 className="animate-spin text-muted-foreground" />
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-2">
                    <Building2 size={32} />
                    <p className="text-sm">No se encontraron proyectos</p>
                </div>
            ) : (
                filteredProjects.map((project) => (
                    <ProjectListCard key={project.id} project={project} />
                ))
            )}
        </div>
    )
}
