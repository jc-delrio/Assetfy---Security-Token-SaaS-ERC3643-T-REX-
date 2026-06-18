import { useState, useEffect } from "react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetBody,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Receipt } from "lucide-react";
import type { Investor } from "@/types/investor";
import { regionMap } from "@/utils/region-map";
import { investorStatusMap } from "../utils/investor-status";
import { formatCurrency, formatNumber } from "@/utils/format-number";
import { getInvestorInvestments, type InvestorInvestment } from "@/services/contracts-sto.service";

type InvestorProfileSheetProps = {
    investor: Investor | null;
    totalInvested: number;
    investmentCount: number;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export default function InvestorProfileSheet({
    investor,
    totalInvested,
    investmentCount,
    open,
    onOpenChange,
}: InvestorProfileSheetProps) {
    const [investments, setInvestments] = useState<InvestorInvestment[]>([]);
    const [loadingInvestments, setLoadingInvestments] = useState(false);

    useEffect(() => {
        if (!open || !investor) {
            setInvestments([]);
            return;
        }
        setLoadingInvestments(true);
        getInvestorInvestments(investor.id)
            .then(setInvestments)
            .catch(console.error)
            .finally(() => setLoadingInvestments(false));
    }, [open, investor?.id]);

    if (!investor) return null;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent>
                <SheetHeader>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 flex items-center justify-center text-neutral-500 font-medium rounded-full bg-neutral-100">
                            {investor.first_name?.charAt(0)}{investor.last_name?.charAt(0)}
                        </div>
                        <div className="flex flex-col gap-1">
                            <SheetTitle>{investor.first_name} {investor.last_name}</SheetTitle>
                            <SheetDescription>{investor.dni}</SheetDescription>
                        </div>
                    </div>
                    <div className="mt-2">
                        <Badge variant={investorStatusMap[investor.status]?.variant}>
                            {investorStatusMap[investor.status]?.label}
                        </Badge>
                    </div>
                </SheetHeader>

                <SheetBody>
                    <div className="flex flex-col gap-6">
                        {/* Info personal */}
                        <div className="flex flex-col gap-3">
                            <p className="text-sm font-medium">Información personal</p>
                            <div className="flex flex-col gap-2 text-sm">
                                <div className="flex items-center justify-between">
                                    <p className="text-neutral-500">Nombre completo</p>
                                    <p className="font-medium">{investor.first_name} {investor.last_name}</p>
                                </div>
                                <div className="flex items-center justify-between">
                                    <p className="text-neutral-500">DNI</p>
                                    <p className="font-medium">{investor.dni}</p>
                                </div>
                                <div className="flex items-center justify-between">
                                    <p className="text-neutral-500">Región</p>
                                    <p className="font-medium">{regionMap[investor.country]?.label ?? investor.country}</p>
                                </div>
                                {investor.address_line && (
                                    <div className="flex items-center justify-between">
                                        <p className="text-neutral-500">Dirección fiscal</p>
                                        <p className="font-medium text-right max-w-[60%]">{investor.address_line}</p>
                                    </div>
                                )}
                                <div className="flex items-center justify-between">
                                    <p className="text-neutral-500">Wallet</p>
                                    <p className="font-mono text-xs text-neutral-600">{investor.address?.slice(0, 6)}...{investor.address?.slice(-4)}</p>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Resumen inversiones */}
                        <div className="flex flex-col gap-3">
                            <p className="text-sm font-medium">Resumen</p>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1 rounded-lg border p-3">
                                    <p className="text-xs text-neutral-500">Total invertido</p>
                                    <p className="font-medium">{formatCurrency(totalInvested)}</p>
                                </div>
                                <div className="flex flex-col gap-1 rounded-lg border p-3">
                                    <p className="text-xs text-neutral-500">Nº de proyectos</p>
                                    <p className="font-medium">{formatNumber(investmentCount)}</p>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Historial inversiones */}
                        <div className="flex flex-col gap-3">
                            <p className="text-sm font-medium">Historial de inversiones</p>

                            {loadingInvestments ? (
                                <p className="text-sm text-neutral-400 text-center py-4">Cargando...</p>
                            ) : investments.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                    <Receipt size={32} strokeWidth={1} className="text-neutral-300 mb-2" />
                                    <p className="text-neutral-500 font-medium text-sm">Sin inversiones</p>
                                    <p className="text-neutral-400 text-xs mt-1">Este inversor aún no ha realizado inversiones</p>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-2">
                                    {investments.map((inv) => {
                                        const d = new Date(inv.created_at);
                                        const dateStr = `${d.getDate()} ${d.toLocaleDateString("es-ES", { month: "long" })} ${d.getFullYear()}`;
                                        return (
                                            <div key={inv.id} className="flex flex-col gap-1.5 rounded-lg border p-3">
                                                <div className="flex items-center justify-between">
                                                    <p className="font-medium text-sm">{inv.asset.name}</p>
                                                    <p className="text-xs text-neutral-400">{dateStr}</p>
                                                </div>
                                                <div className="flex gap-4 text-xs text-neutral-500">
                                                    <p>Precio: <span className="font-medium text-neutral-700">{formatCurrency(inv.price)}</span></p>
                                                    <p>Tokens: <span className="font-medium text-neutral-700">{formatNumber(inv.amount)} #{inv.asset.symbol}</span></p>
                                                </div>
                                                <div className="text-xs">
                                                    <p className="text-neutral-500">Total: <span className="font-medium text-neutral-700">{formatCurrency(inv.amount * inv.price)}</span></p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </SheetBody>
            </SheetContent>
        </Sheet>
    );
}
