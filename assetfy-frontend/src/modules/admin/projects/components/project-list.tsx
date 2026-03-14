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
import { motion, AnimatePresence } from "framer-motion";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group"
import { Search } from "lucide-react"

export default function ProjectList() {
    return (
        <AnimatePresence mode="wait">
            <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
            >
                <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-12 gap-4">
                        <div className="md:col-span-6 col-span-12 flex flex-col">
                            <p className="font-medium">Proyectos</p>
                            <p className="text-sm text-neutral-500">Visualiza el listado de proyectos y accede a su información</p>
                        </div>

                        <div className="md:col-span-6 col-span-12 grid grid-cols-12 gap-2">
                            <InputGroup className="md:col-span-6 col-span-12">
                                <InputGroupInput placeholder="Search..." />
                                <InputGroupAddon>
                                    <Search />
                                </InputGroupAddon>
                            </InputGroup>

                            <Select>
                                <SelectTrigger className="md:col-span-3 col-span-6 w-full">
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
                            
                            <Link to="/projects/create" className="md:col-span-3 col-span-6">
                                <Button className="w-full">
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
            </motion.div>
        </AnimatePresence>
    )
}
