import { ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import InvestorListCard from "./investor-list-card";

export default function InvestorList() {
    return (
        <div className="flex flex-col gap-4">
            <div className="w-full flex md:flex-row flex-col md:items-center items-start justify-between md:gap-0 gap-4">
                <div className="flex flex-col">
                    <p className="font-medium">Inversores</p>
                    <p className="text-sm text-neutral-500">Visualiza el listado de inversores y accede a su información</p>
                </div>
                <div className="flex gap-2">
                    <Button variant={"outline"} size={"icon-xl"}>
                        <ListFilter />
                    </Button>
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
    )
}
