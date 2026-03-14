import { Plus } from "lucide-react";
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

export default function ProjectList() {
    return (
        <div className="flex flex-col gap-4">
            <div className="w-full flex md:flex-row flex-col md:items-center items-start justify-between md:gap-0 gap-4">
                <div className="flex flex-col">
                    <p className="font-medium">Proyectos</p>
                    <p className="text-sm text-neutral-500">Visualiza el listado de proyectos y accede a su información</p>
                </div>
                <div className="flex gap-2">
                    <Select>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Todos" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectItem value="0">Todos</SelectItem>
                                <SelectItem value="draft">Borrador</SelectItem>
                                <SelectItem value="active">Activo</SelectItem>
                                <SelectItem value="financing">En financiación</SelectItem>
                                <SelectItem value="completed">Completado</SelectItem>
                                <SelectItem value="canceled">Cancelado</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                    
                    <Link to="/projects/create">
                        <Button>
                            <Plus strokeWidth={2.5} />
                            Nuevo proyecto
                        </Button>
                    </Link>
                </div>
            </div>
            <div className="flex flex-col gap-2">
                <ProjectListCard 
                    title="Nombre del proyecto"
                    type="Documento"
                    symbol="DOC1"
                    collected="10.000,00 €"
                    supply="80.000"
                    region="España"
                    status="Activo"
                />
                <ProjectListCard 
                    title="Nombre del proyecto"
                    type="Documento"
                    symbol="DOC1"
                    collected="10.000,00 €"
                    supply="80.000"
                    region="España"
                    status="Activo"
                />
                <ProjectListCard 
                    title="Nombre del proyecto"
                    type="Documento"
                    symbol="DOC1"
                    collected="10.000,00 €"
                    supply="80.000"
                    region="España"
                    status="Activo"
                />
                <ProjectListCard 
                    title="Nombre del proyecto"
                    type="Documento"
                    symbol="DOC1"
                    collected="10.000,00 €"
                    supply="80.000"
                    region="España"
                    status="Activo"
                />
                <ProjectListCard 
                    title="Nombre del proyecto"
                    type="Documento"
                    symbol="DOC1"
                    collected="10.000,00 €"
                    supply="80.000"
                    region="España"
                    status="Activo"
                />
            </div>
        </div>
    )
}
