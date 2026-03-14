import ProjectsListCard from "../components/projects-list-card";
import { motion, AnimatePresence } from "framer-motion";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group"
import { Search } from "lucide-react"

export default function ProjectsList() {
    return (
        <AnimatePresence mode="wait">
            <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
            >
                <div className="flex justify-center flex-1">
                    <div className="w-full max-w-7xl flex flex-col gap-6 px-6">
                        <div className="grid grid-cols-12 gap-4 pt-6">
                            <div className="md:col-span-6 col-span-12 flex flex-col">
                                <p className="font-medium">Proyectos</p>
                                <p className="text-sm text-neutral-500">Visualiza el listado de proyectos y accede a su información</p>
                            </div>

                            <div className="md:col-span-6 col-span-12 grid grid-cols-12 gap-2">
                                <div className="col-span-3"></div>
                                <InputGroup className="md:col-span-6 col-span-12">
                                    <InputGroupInput placeholder="Search..." />
                                    <InputGroupAddon>
                                        <Search />
                                    </InputGroupAddon>
                                </InputGroup>

                                <Select>
                                    <SelectTrigger className="md:col-span-3 col-span-12 w-full">
                                        <SelectValue placeholder="Todos" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="0">Todos</SelectItem>
                                            <SelectItem value="financing">En financiación</SelectItem>
                                            <SelectItem value="active">Activos</SelectItem>
                                            <SelectItem value="completed">Completados</SelectItem> 
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-4 pb-6">
                            <ProjectsListCard />
                            <ProjectsListCard />
                            <ProjectsListCard />
                            <ProjectsListCard />
                        </div>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    )
}
