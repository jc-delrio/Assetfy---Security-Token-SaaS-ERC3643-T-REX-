import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuGroup } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, Coins, X, EllipsisVertical } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { invest } from "@/services/contracts-sto.service";
import type { Project } from "@/types/project";
import type { Financing } from "@/types/financing";
import { useFinancings } from "@/hooks/useFinancings";
import { formatCurrency } from "@/utils/format-number";

interface ActionFinancingInvestorFormProps {
    companyId: string;
    userId: string;
    project: Project;
    financing: Financing;
}

export function ActionFinancingInvestorForm({ companyId, userId, project, financing }: ActionFinancingInvestorFormProps) {
    const { refreshFinancings } = useFinancings();

    const [amount, setAmount] = useState("0");
    const [isInvesting, setIsInvesting] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (isOpen) {
            console.log("*******************************");
            console.log("Proyecto seleccionado: ", project);
            if (financing) {
                console.log("Financiacion seleccionada: ", financing);
            }
        }
    }, [financing, isOpen]);

    const handleInvest = async () => {
        if (amount === "" || amount === "0") {
            return;
        }
        try {
            setIsInvesting(true);
            const { result } = await invest(companyId, userId, project.address, parseInt(amount), financing.price);
            if (result) {
                toast.success("Inversión realizada correctamente");
                await refreshFinancings();
                setIsOpen(false);
            } else {
                toast.error("Error al realizar la inversión");
            }
        } catch (error) {
            console.error("Error al realizar la inversión:", error);
            toast.error("Error al realizar la inversión");
        } finally {
            setIsInvesting(false);
        }
    }

    return (
        <div>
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

                        {/* Invest */}
                        {project.status === "financing" && (
                            <Dialog>
                                <DialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                        <Coins />
                                        Invertir
                                    </DropdownMenuItem>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Invertir</DialogTitle>
                                        <DialogDescription>
                                            Participaciones:
                                            <Input
                                                type="number"
                                                placeholder="Cantidad"
                                                value={amount}
                                                onChange={(e) => setAmount(e.target.value)}
                                            />
                                            {parseInt(amount) > 0 && (
                                                <div className="flex flex-col gap-2 mt-2">
                                                    <span className="flex justify-between mt-2">
                                                        <p>Precio por participación:</p>
                                                        <p>{formatCurrency(financing.price)}</p>
                                                    </span>
                                                    <span className="flex justify-between mt-2 font-semibold">
                                                        <p>Total a pagar:</p>
                                                        <p>{formatCurrency(parseInt(amount) * financing.price)}</p>
                                                    </span>
                                                </div>
                                            )}
                                        </DialogDescription>
                                    </DialogHeader>
                                    <DialogFooter>
                                        <DialogClose asChild>
                                            <Button variant="outline">Cancelar</Button>
                                        </DialogClose>
                                        <Button onClick={handleInvest} disabled={amount === "" || amount === "0" || isInvesting}>{isInvesting ? "Procesando..." : "Invertir"}</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        )}

                        {/* Reject */}
                        {project.status === "paused" && (
                            <DropdownMenuItem>
                                <X />
                                Abandonar Proyecto
                            </DropdownMenuItem>
                        )}

                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}