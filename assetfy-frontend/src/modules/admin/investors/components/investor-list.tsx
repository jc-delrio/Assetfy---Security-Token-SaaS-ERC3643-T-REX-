import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import InvestorListCard from "./investor-list-card";
import { motion, AnimatePresence } from "framer-motion";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group"
import { Search } from "lucide-react"

export default function InvestorList() {
    return (
        <AnimatePresence mode="wait">
            <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
            >
                <div className="flex flex-col justify-between gap-4">
                    <div className="grid grid-cols-12 gap-4">
                        <div className="md:col-span-6 col-span-12 flex flex-col">
                            <p className="font-medium">Inversores</p>
                            <p className="text-sm text-neutral-500">Visualiza el listado de inversores y accede a su información</p>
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
                                        <SelectItem value="active">Activo</SelectItem>
                                        <SelectItem value="pending">Pendiente</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <InvestorListCard 
                            name="Nombre Apellidos"
                            email="nombre.apellidos@gmail.com"
                            invested="2.000,00 €"
                            projects="3"
                            region="España"
                            status="Activo"
                        />
                        <InvestorListCard 
                            name="Nombre Apellidos"
                            email="nombre.apellidos@gmail.com"
                            invested="2.000,00 €"
                            projects="3"
                            region="España"
                            status="Activo"
                        />
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    )
}
