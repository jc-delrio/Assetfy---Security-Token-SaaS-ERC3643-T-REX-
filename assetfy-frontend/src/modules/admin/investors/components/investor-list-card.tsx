import { EllipsisVertical, Mail } from "lucide-react";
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

type InvestorListCardProps = {
    name: string;
    email: string;
    invested: string;
    projects: string;
    region: string;
    status: string;
};

const InvestorListCard: React.FC<InvestorListCardProps> = ({
    name = '',
    email = '',
    invested = '',
    projects = '',
    region = '',
    status = ''
}) => {
    return (
        <Card>
            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">
                <div className="md:col-span-4 col-span-12 flex items-center gap-4">
                    <div>
                        <div className="w-10 h-10 rounded-full bg-neutral-200"></div>
                    </div>

                    <div className="flex flex-col gap-1 truncate">
                        <CardTitle className="truncate">{name}</CardTitle>
                        <CardDescription className="flex items-center gap-1 truncate">
                            <Mail size={16}/>
                            {email}
                        </CardDescription>
                    </div>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Invertido</CardDescription>
                    <CardTitle>{invested}</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription className="">Nº de proyectos</CardDescription>
                    <CardTitle>{projects}</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Región</CardDescription>
                    <CardTitle>{region}</CardTitle>
                </div>

                <div className="md:col-span-1 col-span-6">
                    <Badge variant={"investorActive"}>{status}</Badge>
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
                                    Ver información
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    Gestionar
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