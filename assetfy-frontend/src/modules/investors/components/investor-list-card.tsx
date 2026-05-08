import { EllipsisVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Investor } from "../../../types/investor";
import { regionMap } from "@/utils/region-map";
import { investorStatusMap } from "../utils/investor-status";

const InvestorListCard: React.FC<Investor> = ({
    first_name,
    last_name,
    country,
    status
}) => {
    return (
        <Card>
            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">
                <div className="md:col-span-4 col-span-12 flex items-center gap-4">
                    <div>
                        <div className="w-10 h-10 flex items-center justify-center text-gray-500 rounded-full bg-neutral-100">
                            {first_name?.charAt(0)}{last_name?.charAt(0)}
                        </div>
                    </div>

                    <div className="flex flex-col gap-1 truncate">
                        <CardTitle className="truncate">{first_name}</CardTitle>
                        <CardDescription>{last_name}</CardDescription>
                    </div>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Invertido</CardDescription>
                    <CardTitle>0</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription className="">Nº de proyectos</CardDescription>
                    <CardTitle>0</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Región</CardDescription>
                    <CardTitle>{regionMap[country].label}</CardTitle>
                </div>

                <div className="md:col-span-1 col-span-6">
                    <Badge variant={investorStatusMap[status]?.variant}>
                        {investorStatusMap[status]?.label}
                    </Badge>
                </div>

                <div className="absolute right-4 top-0 md:top-1.5">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant={"outline"} size={"icon"}>
                                <EllipsisVertical />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuGroup>
                                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                <DropdownMenuItem>
                                    Gestionar
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    Ver información
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                            <DropdownMenuGroup>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant="destructive">
                                    Eliminar
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </CardHeader>
        </Card>
    )
}

export default InvestorListCard;