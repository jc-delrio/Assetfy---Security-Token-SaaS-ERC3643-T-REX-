import { EllipsisVertical, FileText } from "lucide-react";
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
import { Link } from "react-router-dom";

type ProjectListCardProps = {
    title: string;
    type: string;
    symbol: string;
    collected: string;
    supply: string;
    region: string;
    status: string;
};

const ProjectListCard: React.FC<ProjectListCardProps> = ({
    title = '',
    type = '',
    symbol = '',
    collected = '',
    supply = '',
    region = '',
    status = ''
}) => {
    return (
        <Card>
            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">
                <div className="md:col-span-4 col-span-12 flex items-center gap-4">
                    <div>
                        <div className="w-10 h-10 rounded-md bg-neutral-200"></div>
                    </div>

                    <div className="flex flex-col gap-1 truncate">
                        <CardTitle className="truncate">{title}</CardTitle>
                        <CardDescription className="flex items-center gap-1">
                            <FileText size={16}/>
                            {type} · #{symbol}
                        </CardDescription>
                    </div>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Recaudado</CardDescription>
                    <CardTitle>{collected}</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Supply disponible</CardDescription>
                    <CardTitle>{supply}</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Región</CardDescription>
                    <CardTitle>{region}</CardTitle>
                </div>

                <div className="md:col-span-1 col-span-6">
                    <Badge variant={"projectActive"}>{status}</Badge>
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
                                <Link to="/projects/id">
                                    <DropdownMenuItem>
                                        Editar
                                    </DropdownMenuItem>
                                </Link>
                                <DropdownMenuItem>
                                    Ver detalles
                                </DropdownMenuItem>
                                <Link to="/projects/id/distribution">
                                    <DropdownMenuItem>
                                        Nuevo reparto
                                    </DropdownMenuItem>
                                </Link>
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

export default ProjectListCard;