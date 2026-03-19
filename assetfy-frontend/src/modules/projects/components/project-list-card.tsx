import { Ban, ChartPie, CirclePause, CirclePlay, Coins, EllipsisVertical, Eye, Pencil, RefreshCcw, Trash2 } from "lucide-react";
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

import type { Project } from "@/modules/projects/types/project";
import { projectStatusMap } from "../utils/project-status";
import { projectTypeMap } from "../utils/project-type";
import { formatCurrency } from "@/utils/format-currency";
import { formatNumber } from "@/utils/format-number";

const ProjectListCard: React.FC<Project> = ({
    title,
    type,
    symbol,
    collected,
    supply,
    region,
    status
}) => {
    const IconType = projectTypeMap[type].icon;

    return (
        <Card>
            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">
                <div className="md:col-span-4 col-span-12 flex flex-col gap-1 truncate">
                    <CardTitle className="truncate">{title}</CardTitle>
                    <CardDescription className="flex items-center gap-1">
                        <IconType size={16} />
                        {projectTypeMap[type]?.label} · #{symbol}
                    </CardDescription>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Región</CardDescription>
                    <CardTitle>{region}</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Recaudado</CardDescription>
                    <CardTitle>{formatCurrency(collected)}</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Supply disponible</CardDescription>
                    <CardTitle>{formatNumber(supply)}</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6">
                    <Badge variant={projectStatusMap[status]?.variant}>
                        {projectStatusMap[status]?.label}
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

                                <Link to="/projects/id" onClick={(e) => status === "completed" && e.preventDefault()}>
                                    <DropdownMenuItem disabled={status === "completed"}>
                                        <Pencil />
                                        Editar
                                    </DropdownMenuItem>
                                </Link>

                                <Link to="/projects/id">
                                    <DropdownMenuItem>
                                        <Eye />
                                        Detalles
                                    </DropdownMenuItem>
                                </Link>

                                {["active", "financing"].includes(status) ? (
                                    <Link to="/projects/id/distribution">
                                        <DropdownMenuItem>
                                            <ChartPie />
                                            Reparto
                                        </DropdownMenuItem>
                                    </Link>
                                ) : (
                                    <DropdownMenuItem disabled>
                                        <ChartPie />
                                        Reparto
                                    </DropdownMenuItem>
                                )}

                                <DropdownMenuItem disabled={!["draft", "active", "financing"].includes(status)}>
                                    <Coins />
                                    Financiación
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                            
                            <DropdownMenuGroup>
                                <DropdownMenuSeparator />

                                {status === "paused" ? (
                                    <DropdownMenuItem>
                                        <CirclePlay />
                                        Reanudar
                                    </DropdownMenuItem>
                                ) : (
                                    <DropdownMenuItem disabled={!["active", "financing"].includes(status)}>
                                        <CirclePause />
                                        Pausar
                                    </DropdownMenuItem>
                                )}

                                {status === "cancelled" ? (
                                    <DropdownMenuItem>
                                        <RefreshCcw />
                                        Reactivar
                                    </DropdownMenuItem>
                                ) : (
                                    <DropdownMenuItem
                                        variant="destructive"
                                        disabled={!["draft", "active", "financing", "paused"].includes(status)}
                                    >
                                        <Ban />
                                        Cancelar
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuGroup>
                            
                            <DropdownMenuGroup>
                                <DropdownMenuSeparator />
                                
                                <DropdownMenuItem
                                    variant="destructive"
                                    disabled={status !== "cancelled"}
                                >
                                    <Trash2 />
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