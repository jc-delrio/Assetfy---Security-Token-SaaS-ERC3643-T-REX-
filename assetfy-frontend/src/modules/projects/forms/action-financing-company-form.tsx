import { useState, useEffect } from "react";
import { Ban, ChartPie, CirclePause, CirclePlay, Coins, EllipsisVertical, Eye, SquareCheckBig, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { startFinancing, completeFinancing, cancelFinancing, endFinancing, pauseFinancing, unpauseFinancing } from "@/services/contracts-sto.service";
import { toast } from "sonner";
import type { Project } from "@/types/project";
import type { Financing } from "@/types/financing";
import type { Company } from "@/types/company";
import { useProjects } from "@/hooks/useProjects";
import { useFinancings } from "@/hooks/useFinancings";

interface ActionFinancingCompanyFormProps {
    userId: string;
    company: Company;
    project: Project;
    financing: Financing;
}

export function ActionFinancingCompanyForm({ userId, company, project, financing }: ActionFinancingCompanyFormProps) {
    const { refreshProjects } = useProjects();
    const { refreshFinancings } = useFinancings();

    const [amount, setAmount] = useState(0);
    const [price, setPrice] = useState(0);
    const [minInvestment, setMinInvestment] = useState(0);
    const [maxInvestment, setMaxInvestment] = useState(0);
    const [allowRejects] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [waiting, setWaiting] = useState(false);

    useEffect(() => {
        if (!financing) {
            setAmount(0);
            setPrice(0);
            setMinInvestment(0);
            setMaxInvestment(0);
        }

        if (isOpen) {
            console.log("*******************************");
            console.log("Proyecto seleccionado: ", project);
            if (financing) {
                console.log("Financiacion seleccionada: ", financing);
            }
        }
    }, [financing, isOpen]);

    const handleStartFinancing = async () => {
        setWaiting(true);
        const { result } = await startFinancing(userId, project.address, parseInt((amount).toFixed(2)), parseInt((price).toFixed(2)), parseInt((amount / price).toFixed(0)), parseInt((minInvestment / price).toFixed(0)), parseInt((maxInvestment / price).toFixed(0)), allowRejects);

        if (result) {
            toast.success("Financiación iniciada correctamente");
            await refreshProjects();
            await refreshFinancings();
            setIsOpen(false);
        } else {
            toast.error("Error al iniciar la financiación");
        }
        setWaiting(false);
    }

    const handleCompleteFinancing = async () => {
        setWaiting(true);
        const { result } = await completeFinancing(userId, project.address);

        if (result) {
            toast.success("Financiación completada correctamente");
            await refreshProjects();
            await refreshFinancings();
            setIsOpen(false);
        } else {
            toast.error("Error al completar la financiación");
        }
        setWaiting(false);
    }

    const handleCancelFinancing = async () => {
        setWaiting(true);
        const { result } = await cancelFinancing(userId, project.address);

        if (result) {
            toast.success("Financiación cancelada correctamente");
            await refreshProjects();
            await refreshFinancings();
            setIsOpen(false);
        } else {
            toast.error("Error al cancelar la financiación");
        }
        setWaiting(false);
    }

    const handleEndFinancing = async () => {
        setWaiting(true);
        const { result } = await endFinancing(userId, project.address);

        if (result) {
            toast.success("Financiación finalizada correctamente");
            await refreshProjects();
            await refreshFinancings();
            setIsOpen(false);
        } else {
            toast.error("Error al finalizar la financiación");
        }
        setWaiting(false);
    }

    const handlePauseFinancing = async () => {
        setWaiting(true);
        const { result } = await pauseFinancing(userId, project.address);

        if (result) {
            toast.success("Financiación pausada correctamente");
            await refreshProjects();
            await refreshFinancings();
            setIsOpen(false);
        } else {
            toast.error("Error al pausar la financiación");
        }
        setWaiting(false);
    }

    const handleUnpauseFinancing = async () => {
        setWaiting(true);
        const { result } = await unpauseFinancing(userId, project.address);

        if (result) {
            toast.success("Financiación reanudada correctamente");
            await refreshProjects();
            await refreshFinancings();
            setIsOpen(false);
        } else {
            toast.error("Error al reanudar la financiación");
        }
        setWaiting(false);
    }

    const isFinancingDisabled = !["draft", "completed"].includes(project.status);
    return (
        <DropdownMenu onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
                <Button variant={"outline"} size={"icon"}>
                    <EllipsisVertical />
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent>
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>

                    {/* Details */}
                    <Link to={`/projects/${project.id}`}>
                        <DropdownMenuItem>
                            <Eye />
                            Detalles
                        </DropdownMenuItem>
                    </Link>

                    {/* Sharing */}
                    {["active", "financing", "completed"].includes(project.status) ? (
                        <Link to={`/projects/${project.id}/distribution`}>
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
                        {project.status === "paused" ? (
                            <DialogTrigger asChild>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <CirclePlay />
                                    Reanudar
                                </DropdownMenuItem>
                            </DialogTrigger>
                        ) : (
                            <DialogTrigger asChild disabled={!["active", "financing"].includes(project.status)}>
                                <DropdownMenuItem
                                    disabled={!["active", "financing"].includes(project.status)}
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
                                    {project.status === "paused" ? "Reanudar el proyecto" : "¿Necesitas pausar el proyecto?"}</DialogTitle>
                                <DialogDescription>
                                    {project.status === "paused" ?
                                        "Al reanudar el proyecto el acceso a la inversión volverá a habilitarse para tus usuarios." :
                                        "Si pausas el proyecto se bloqueará el acceso a inversión a tus usuarios hasta que vuelvas a reanudarlo. El proyecto seguirá visible en tu listado."
                                    }
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="p-3">
                                <DialogClose asChild>
                                    <Button variant={"outline"}>Cancelar</Button>
                                </DialogClose>
                                {project.status === "paused" ?
                                    <Button focusColor={company?.color} onClick={handleUnpauseFinancing}>Sí, reanudar</Button> :
                                    <Button focusColor={company?.color} onClick={handlePauseFinancing}>Sí, pausar</Button>
                                }
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    {/* Complete phase */}
                    <Dialog>
                        <DialogTrigger asChild disabled={!["draft", "active", "financing", "paused"].includes(project.status)}>
                            <DropdownMenuItem
                                disabled={!["active", "financing"].includes(project.status)}
                                onSelect={(e) => e.preventDefault()}
                            >
                                <SquareCheckBig />
                                Completar fase
                            </DropdownMenuItem>
                        </DialogTrigger>

                        <DialogContent>
                            <DialogHeader className="p-3">
                                <DialogTitle>
                                    Completar fase
                                </DialogTitle>
                                <DialogDescription>
                                    Al completar la fase comunicarás a tus inversores la finalización de la misma.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="p-3">
                                <DialogClose asChild>
                                    <Button variant={"outline"}>Cancelar</Button>
                                </DialogClose>
                                <Button focusColor={company?.color} onClick={handleCompleteFinancing}>Sí, completar</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    {/* End */}
                    <Dialog>
                        <DialogTrigger asChild disabled={!["draft", "active", "financing", "paused"].includes(project.status)}>
                            <DropdownMenuItem
                                disabled={!["active", "paused"].includes(project.status)}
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
                        <DialogTrigger asChild disabled={!["draft", "active", "financing", "paused"].includes(project.status)}>
                            <DropdownMenuItem
                                variant="destructive"
                                disabled={!["active", "financing", "paused"].includes(project.status)}
                                onSelect={(e) => e.preventDefault()}
                            >
                                <Ban />
                                Cancelar
                            </DropdownMenuItem>
                        </DialogTrigger>

                        <DialogContent>
                            <DialogHeader className="p-3">
                                <DialogTitle>
                                    {project.status === "cancelled" ? "Reactivar el proyecto" : "¿Necesitas cancelar el proyecto?"}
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
                        <DialogTrigger asChild disabled={project.status !== "cancelled"}>
                            <DropdownMenuItem
                                variant="destructive"
                                disabled={!["cancelled", "draft"].includes(project.status)}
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
    )
}