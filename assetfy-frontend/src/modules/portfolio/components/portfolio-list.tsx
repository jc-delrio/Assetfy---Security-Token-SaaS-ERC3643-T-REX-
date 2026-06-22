import { Building2, Loader2, Plus } from "lucide-react";
import PortfolioListCard from "./portfolio-list-card";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { useState, type ReactNode } from "react";
import PageNavTools from "@/components/navigation/page-nav-tools";
import type { Project } from "@/types/project";
import type { Financing } from "@/types/financing";
import type { Investment } from "@/types/investment";

type PortfolioListProps = {
    projects: Project[];
    financings: Financing[];
    investments: Investment[];
    loading: boolean;
    actions?: ReactNode;
};

export default function PortfolioList({ projects, financings, investments, loading, actions }: PortfolioListProps) {
    const [statusFilter, setStatusFilter] = useState("all");
    const [typeFilter, setTypeFilter] = useState("all");

    const statusOptions = [
        { value: "all", label: "Todos" },
        { value: "active", label: "Activo" },
        { value: "financing", label: "En financiación" },
        { value: "paused", label: "Pausado" },
        { value: "completed", label: "Completado" },
    ];

    const typeOptions = [
        { value: "all", label: "Todos" },
        { value: "realState", label: "Inmobiliario" },
        { value: "document", label: "Documento" },
    ];

    const filteredProjects = projects.filter((p) =>
        financings.some((f) => f.asset_id === p.id)
    );

    return (
        <div className="flex flex-col gap-4">
            <PageNavTools
                title="Proyectos"
                description="Visualiza el listado de proyectos en los que participas"
            >
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full">
                        <span className="text-muted-foreground">Estado:</span>
                        <SelectValue placeholder="Estado" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            {statusOptions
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

                {actions}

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
                    <PortfolioListCard key={project.id} project={project} investments={investments} />
                ))
            )}
        </div>
    )
}
