import { useState } from "react";
import { Ban, ChartPie, CirclePause, CirclePlay, Coins, EllipsisVertical, Eye, SquareCheckBig, Trash2 } from "lucide-react";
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
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Link } from "react-router-dom";
import type { Project } from "@/modules/projects/types/project";
import { projectStatusMap } from "../utils/project-status";
import { projectTypeMap } from "../utils/project-type";
import { formatCurrency, formatPercentage } from "@/utils/format-number";
import { startFinancing, completeFinancing, cancelFinancing, endFinancing, pauseFinancing, unpauseFinancing } from "@/services/contracts.service";
import { getTokenAddress } from "@/services/supabase.service";
import { useAuth } from "@/context/auth-context";
import { toast } from "sonner";
import { regionMap } from "@/utils/region-map";

const ProjectListCard: React.FC<Project> = ({
    id,
    name,
    region,
    status,
    symbol,
    type,
    profitability,
    amount_to_collect,
    available_supply,
}) => {
    const { user, company } = useAuth();
    const IconType = projectTypeMap[type].icon;

    const [amount, setAmount] = useState(0);
    const [price, setPrice] = useState(0);
    const [minInvestment, setMinInvestment] = useState(0);
    const [maxInvestment, setMaxInvestment] = useState(0);
    const [allowRejects] = useState(false);
    const [waiting, setWaiting] = useState(false);

    const handleStartFinancing = async () => {
        setWaiting(true);
        const tokenAddress = await getTokenAddress(id);
        if (!tokenAddress) return console.log("No se ha encontrado la dirección del token");

        const { result } = await startFinancing(user!.id, tokenAddress, parseInt((amount).toFixed(2)), parseInt((price).toFixed(2)), parseInt((amount / price).toFixed(0)), parseInt((minInvestment / price).toFixed(0)), parseInt((maxInvestment / price).toFixed(0)), allowRejects);

        if (result) {
            toast.success("Financiación iniciada correctamente");
        } else {
            toast.error("Error al iniciar la financiación");
        }
        setWaiting(false);
    }

    const handleCompleteFinancing = async () => {
        setWaiting(true);
        const tokenAddress = await getTokenAddress(id);
        if (!tokenAddress) return console.log("No se ha encontrado la dirección del token");

        const { result } = await completeFinancing(user!.id, tokenAddress);

        if (result) {
            toast.success("Financiación completada correctamente");
        } else {
            toast.error("Error al completar la financiación");
        }
        setWaiting(false);
    }

    const handleCancelFinancing = async () => {
        setWaiting(true);
        const tokenAddress = await getTokenAddress(id);
        if (!tokenAddress) return console.log("No se ha encontrado la dirección del token");

        const { result } = await cancelFinancing(user!.id, tokenAddress);

        if (result) {
            toast.success("Financiación cancelada correctamente");
        } else {
            toast.error("Error al cancelar la financiación");
        }
        setWaiting(false);
    }

    const handleEndFinancing = async () => {
        setWaiting(true);
        const tokenAddress = await getTokenAddress(id);
        if (!tokenAddress) return console.log("No se ha encontrado la dirección del token");

        const { result } = await endFinancing(user!.id, tokenAddress);

        if (result) {
            toast.success("Financiación finalizada correctamente");
        } else {
            toast.error("Error al finalizar la financiación");
        }
        setWaiting(false);
    }

    const handlePauseFinancing = async () => {
        setWaiting(true);
        const tokenAddress = await getTokenAddress(id);
        if (!tokenAddress) return console.log("No se ha encontrado la dirección del token");

        const { result } = await pauseFinancing(user!.id, tokenAddress);

        if (result) {
            toast.success("Financiación pausada correctamente");
        } else {
            toast.error("Error al pausar la financiación");
        }
        setWaiting(false);
    }

    const handleUnpauseFinancing = async () => {
        setWaiting(true);
        const tokenAddress = await getTokenAddress(id);
        if (!tokenAddress) return console.log("No se ha encontrado la dirección del token");

        const { result } = await unpauseFinancing(user!.id, tokenAddress);

        if (result) {
            toast.success("Financiación reanudada correctamente");
        } else {
            toast.error("Error al reanudar la financiación");
        }
        setWaiting(false);
    }

    const isFinancingDisabled = !["draft", "active", "financing"].includes(status) || available_supply > 0;

    return (
        <Card>
            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">
                <div className="md:col-span-3 col-span-12 flex flex-col gap-1 truncate">
                    <CardTitle className="truncate">{name}</CardTitle>
                    <CardDescription className="flex items-center gap-1">
                        <IconType size={16} />
                        {projectTypeMap[type]?.label} · #{symbol}
                    </CardDescription>
                </div>

                <div className="md:col-span-3 col-span-12 flex flex-col gap-1">
                    <CardDescription>Recaudado</CardDescription>
                    <CardTitle>{formatCurrency(0)}<span className="font-light text-neutral-500">/{formatCurrency(amount_to_collect)}</span></CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Rentabilidad</CardDescription>
                    <CardTitle>{formatPercentage(profitability)}</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Región</CardDescription>
                    <CardTitle>{regionMap[region]?.label}</CardTitle>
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

                                {/* Details */}
                                <Link to={`/projects/${id}`}>
                                    <DropdownMenuItem>
                                        <Eye />
                                        Detalles
                                    </DropdownMenuItem>
                                </Link>

                                {/* Sharing */}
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

                                {/* Financing */}
                                <Dialog>
                                    <DialogTrigger asChild disabled={isFinancingDisabled}>
                                        <DropdownMenuItem
                                            disabled={isFinancingDisabled}
                                            onSelect={(e) => e.preventDefault()}
                                        >
                                            <Coins />
                                            Financiación
                                        </DropdownMenuItem>
                                    </DialogTrigger>

                                    <DialogContent accentColor={company?.color}>
                                        <DialogHeader className="p-3">
                                            <DialogTitle>Añadir financiación</DialogTitle>
                                            <DialogDescription>
                                                Añade la información sobre la financiación que necesita el proyecto.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <FieldGroup className="px-3">
                                            <Field>
                                                <Label htmlFor="amount">Cantidad</Label>
                                                <Input id="amount" name="amount" placeholder="0" value={amount} onChange={(e) => setAmount(Number(e.target.value))} focusColor={company?.color} />
                                            </Field>
                                            <Field>
                                                <Label htmlFor="tokenPrice">Precio del token</Label>
                                                <Input id="tokenPrice" name="tokenPrice" placeholder="0" value={price} onChange={(e) => setPrice(Number(e.target.value))} focusColor={company?.color} />
                                                <div className="flex justify-between items-center">
                                                    <p className="text-xs text-neutral-500">Nº de tokens</p>
                                                    <p className="text-xs">{amount > 0 && price > 0 ? (amount / price).toFixed(0) : 0}</p>
                                                </div>
                                            </Field>
                                            <Field>
                                                <Label htmlFor="minInvest">Inversión mínima</Label>
                                                <Input id="minInvest" name="minInvest" placeholder="0" value={minInvestment} onChange={(e) => setMinInvestment(Number(e.target.value))} focusColor={company?.color} />
                                            </Field>
                                            <Field>
                                                <Label htmlFor="maxInvest">Inversión máxima</Label>
                                                <Input id="maxInvest" name="maxInvest" placeholder="0" value={maxInvestment} onChange={(e) => setMaxInvestment(Number(e.target.value))} focusColor={company?.color} />
                                            </Field>
                                        </FieldGroup>
                                        <DialogFooter className="p-3">
                                            <DialogClose asChild>
                                                <Button variant={"outline"}>Cancelar</Button>
                                            </DialogClose>
                                            <Button onClick={handleStartFinancing} focusColor={company?.color} disabled={waiting}>Abrir financiación</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </DropdownMenuGroup>

                            <DropdownMenuGroup>
                                <DropdownMenuSeparator />

                                {/* Pause & Unpause */}
                                <Dialog>
                                    {status === "paused" ? (
                                        <DialogTrigger asChild>
                                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                                <CirclePlay />
                                                Reanudar
                                            </DropdownMenuItem>
                                        </DialogTrigger>
                                    ) : (
                                        <DialogTrigger asChild disabled={!["active", "financing"].includes(status)}>
                                            <DropdownMenuItem
                                                disabled={!["active", "financing"].includes(status)}
                                                onSelect={(e) => e.preventDefault()}
                                            >
                                                <CirclePause />
                                                Pausar
                                            </DropdownMenuItem>
                                        </DialogTrigger>
                                    )}

                                    <DialogContent>
                                        <DialogHeader className="p-3">
                                            <DialogTitle>
                                                {status === "paused" ? "Reanudar el proyecto" : "¿Necesitas pausar el proyecto?"}</DialogTitle>
                                            <DialogDescription>
                                                {status === "paused" ?
                                                    "Al reanudar el proyecto el acceso a la inversión volverá a habilitarse para tus usuarios." :
                                                    "Si pausas el proyecto se bloqueará el acceso a inversión a tus usuarios hasta que vuelvas a reanudarlo. El proyecto seguirá visible en tu listado."
                                                }
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter className="p-3">
                                            <DialogClose asChild>
                                                <Button variant={"outline"}>Cancelar</Button>
                                            </DialogClose>
                                            {status === "paused" ?
                                                <Button focusColor={company?.color} onClick={handleUnpauseFinancing}>Sí, reanudar</Button> :
                                                <Button focusColor={company?.color} onClick={handlePauseFinancing}>Sí, pausar</Button>
                                            }
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>

                                {/* Close */}
                                <Dialog>
                                    <DialogTrigger asChild disabled={!["draft", "active", "financing", "paused"].includes(status)}>
                                        <DropdownMenuItem
                                            disabled={!["active", "paused"].includes(status)}
                                            onSelect={(e) => e.preventDefault()}
                                        >
                                            <SquareCheckBig />
                                            Cerrar proyecto
                                        </DropdownMenuItem>
                                    </DialogTrigger>

                                    <DialogContent>
                                        <DialogHeader className="p-3">
                                            <DialogTitle>
                                                Cerrar
                                            </DialogTitle>
                                            <DialogDescription>
                                                ¡Enhorabuena, proyecto completado!<br />
                                                Al cerrar el proyecto comunicarás a tus inversores la finalización del mismo.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter className="p-3">
                                            <DialogClose asChild>
                                                <Button variant={"outline"}>Cancelar</Button>
                                            </DialogClose>
                                            <Button focusColor={company?.color} onClick={handleEndFinancing}>Sí, cerrar</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>

                                {/* Cancel */}
                                <Dialog>
                                    <DialogTrigger asChild disabled={!["draft", "active", "financing", "paused"].includes(status)}>
                                        <DropdownMenuItem
                                            variant="destructive"
                                            disabled={!["active", "financing", "paused"].includes(status)}
                                            onSelect={(e) => e.preventDefault()}
                                        >
                                            <Ban />
                                            Cancelar
                                        </DropdownMenuItem>
                                    </DialogTrigger>

                                    <DialogContent>
                                        <DialogHeader className="p-3">
                                            <DialogTitle>
                                                {status === "cancelled" ? "Reactivar el proyecto" : "¿Necesitas cancelar el proyecto?"}
                                            </DialogTitle>
                                            <DialogDescription>
                                                Si cancelas el proyecto se eliminará del listado de proyectos a los que pueden acceder tus usuarios. Puedes deshacer esta acción más tarde.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter className="p-3">
                                            <DialogClose asChild>
                                                <Button variant={"outline"}>Cancelar</Button>
                                            </DialogClose>
                                            <Button variant="destructive" onClick={handleCancelFinancing}>Sí, cancelar</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </DropdownMenuGroup>

                            <DropdownMenuGroup>
                                <DropdownMenuSeparator />

                                {/* Delete */}
                                <Dialog>
                                    <DialogTrigger asChild disabled={status !== "cancelled"}>
                                        <DropdownMenuItem
                                            variant="destructive"
                                            disabled={!["cancelled", "draft"].includes(status)}
                                            onSelect={(e) => e.preventDefault()}
                                        >
                                            <Trash2 />
                                            Eliminar
                                        </DropdownMenuItem>
                                    </DialogTrigger>

                                    <DialogContent>
                                        <DialogHeader className="p-3">
                                            <DialogTitle>¿Eliminar el proyecto?</DialogTitle>
                                            <DialogDescription>
                                                Esta acción es permanente y no se puede deshacer. El proyecto y toda su información serán eliminados definitivamente.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter className="p-3">
                                            <DialogClose asChild>
                                                <Button variant={"outline"}>Cancelar</Button>
                                            </DialogClose>
                                            <Button variant="destructive">Sí, eliminar</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </DropdownMenuGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </CardHeader>
        </Card>
    )
}

export default ProjectListCard;