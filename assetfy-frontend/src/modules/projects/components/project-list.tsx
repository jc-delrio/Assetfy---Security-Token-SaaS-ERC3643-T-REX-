import { Building2, Plus } from "lucide-react";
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
import { useAuth } from "@/context/auth-context";
import PageNavTools from "@/components/navigation/page-nav-tools";
import type { Project } from "@/modules/projects/types/project";
import { useState } from "react";

export default function ProjectList() {
    const { role } = useAuth();

    const mockProjects: Project[] = [
        {
            title: "Proyecto 6",
            type: "realState",
            symbol: "ASSY6",
            collected: 0,
            supply: 3200,
            region: "España",
            status: "draft",
        },
        {
            title: "Proyecto 5",
            type: "document",
            symbol: "ASSY5",
            collected: 0,
            supply: 5000,
            region: "España",
            status: "active",
        },
        {
            title: "Proyecto 4",
            type: "document",
            symbol: "ASSY4",
            collected: 95000,
            supply: 950,
            region: "España",
            status: "financing",
        },
        {
            title: "Proyecto 3",
            type: "realState",
            symbol: "ASSY3",
            collected: 320000,
            supply: 3200,
            region: "España",
            status: "paused",
        },
        {
            title: "Proyecto 2",
            type: "realState",
            symbol: "ASSY2",
            collected: 0,
            supply: 7500,
            region: "España",
            status: "cancelled",
        },
        {
            title: "Proyecto 1",
            type: "document",
            symbol: "ASSY1",
            collected: 210000,
            supply: 2100,
            region: "España",
            status: "completed",
        },
    ];

    const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
    const statusOptions = [
        { value: "all", label: "Todos" },
        { value: "draft", label: "Borrador", onlyCompany: true },
        { value: "active", label: "Activo" },
        { value: "financing", label: "En financiación" },
        { value: "paused", label: "Pausado" },
        { value: "completed", label: "Completado" },
        { value: "cancelled", label: "Cancelado", onlyCompany: true },
    ];

    const [typeFilter, setTypeFilter] = useState<string | undefined>(undefined);
    const typeOptions = [
        { value: "all", label: "Todos" },
        { value: "realState", label: "Inmobiliario" },
        { value: "document", label: "Documento" },
    ];

    const filteredProjects = mockProjects
        .filter((p) => !statusFilter || statusFilter === "all" || p.status === statusFilter)
        .filter((p) => !typeFilter || typeFilter === "all" || p.type === typeFilter)

    return (
        <div className="flex flex-col gap-4">
            <PageNavTools
                title="Proyectos"
                description="Visualiza el listado de proyectos y accede a su información"
            >
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full">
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
                        <Button>
                            <Plus strokeWidth={2.5} />
                            Nuevo proyecto
                        </Button>
                    </Link>
                )}
            </PageNavTools>

            <div className="flex flex-col gap-2">
                {filteredProjects.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-2">
                        <Building2 size={32} />
                        <p className="text-sm">No se encontraron proyectos</p>
                    </div>
                ) : (
                    filteredProjects.map((project) => (
                        <ProjectListCard key={project.symbol} {...project} />
                    ))
                )}
            </div>
        </div>
    )
}
