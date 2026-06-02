import { useState } from "react";
import { EllipsisVertical, User, Ban } from "lucide-react";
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
import { formatCurrency, formatNumber } from "@/utils/format-number";
import InvestorProfileSheet from "./investor-profile-sheet";

type InvestorListCardProps = Investor & {
    totalInvested: number;
    investmentCount: number;
};

const InvestorListCard: React.FC<InvestorListCardProps> = (props) => {
    const {
        first_name,
        last_name,
        country,
        status,
        totalInvested,
        investmentCount,
    } = props;

    const [sheetOpen, setSheetOpen] = useState(false);

    return (
        <>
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
                        <CardTitle>{formatCurrency(totalInvested)}</CardTitle>
                    </div>

                    <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                        <CardDescription>Nº de proyectos</CardDescription>
                        <CardTitle>{formatNumber(investmentCount)}</CardTitle>
                    </div>

                    <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                        <CardDescription>Región</CardDescription>
                        <CardTitle>{regionMap[country]?.label ?? country}</CardTitle>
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
                                    <DropdownMenuItem onSelect={() => setSheetOpen(true)}>
                                        <User size={14} />
                                        Ver perfil
                                    </DropdownMenuItem>
                                </DropdownMenuGroup>
                                <DropdownMenuGroup>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem variant="destructive">
                                        <Ban size={14} />
                                        Bloquear
                                    </DropdownMenuItem>
                                </DropdownMenuGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </CardHeader>
            </Card>

            <InvestorProfileSheet
                investor={props}
                totalInvested={totalInvested}
                investmentCount={investmentCount}
                open={sheetOpen}
                onOpenChange={setSheetOpen}
            />
        </>
    )
}

export default InvestorListCard;