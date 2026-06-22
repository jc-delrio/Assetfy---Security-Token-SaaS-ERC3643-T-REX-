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
import { getDistributionsByInvestor } from "@/services/supabase.service";
import type { DistributionClaim } from "@/types/distribution";
import { useProjects } from "@/hooks/useProjects";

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
    const { projects } = useProjects();
    const [investments, setInvestments] = useState<InvestorInvestment[]>([]);
    const [yields, setYields] = useState<DistributionClaim[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);

    useEffect(() => {
        if (!open || !investor) {
            setInvestments([]);
            setYields([]);
            return;
        }
        setLoadingHistory(true);
        Promise.all([
            getInvestorInvestments(investor.id).catch(() => [] as InvestorInvestment[]),
            investor.address
                ? getDistributionsByInvestor(investor.address).catch(() => [] as DistributionClaim[])
                : Promise.resolve([] as DistributionClaim[]),
        ])
            .then(([invs, claims]) => {
                setInvestments(invs);
                setYields(claims);
            })
            .catch(console.error)
            .finally(() => setLoadingHistory(false));
    }, [open, investor?.id]);

    if (!investor) return null;

    const projectMap = new Map(projects.map((p) => [p.id, p]));

    type HistoryEntry =
        | { kind: "investment"; id: string; date: Date; investment: InvestorInvestment }
        | { kind: "yield"; id: string; date: Date; amount: number; status: string; assetName: string; assetSymbol: string };

    const historyItems: HistoryEntry[] = [
        ...investments.map((inv) => ({
            kind: "investment" as const,
            id: inv.id,
            date: new Date(inv.created_at),
            investment: inv,
        })),
        ...yields.map((claim) => {
            const proj = claim.distribution ? projectMap.get(claim.distribution.asset_id) : undefined;
            return {
                kind: "yield" as const,
                id: claim.id,
                date: new Date(claim.distribution?.created_at ?? claim.created_at),
                amount: claim.amount,
                status: claim.status,
                assetName: proj?.name ?? "Proyecto",
                assetSymbol: proj?.symbol ?? "",
            };
        }),
    ].sort((a, b) => b.date.getTime() - a.date.getTime());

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

                        {/* Historial */}
                        <div className="flex flex-col gap-3">
                            <p className="text-sm font-medium">Historial</p>

                            {loadingHistory ? (
                                <p className="text-sm text-neutral-400 text-center py-4">Cargando...</p>
                            ) : historyItems.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                    <Receipt size={32} strokeWidth={1} className="text-neutral-300 mb-2" />
                                    <p className="text-neutral-500 font-medium text-sm">Sin movimientos</p>
                                    <p className="text-neutral-400 text-xs mt-1">Este inversor aún no tiene inversiones ni rendimientos</p>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-2">
                                    {historyItems.map((item) => {
                                        const dateStr = `${item.date.getDate()} ${item.date.toLocaleDateString("es-ES", { month: "long" })} ${item.date.getFullYear()}`;
                                        if (item.kind === "investment") {
                                            const inv = item.investment;
                                            return (
                                                <div key={item.id} className="flex flex-col gap-1.5 rounded-lg border p-3">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs px-2 py-0.5 rounded-md border bg-blue-50/80 border-blue-100 text-blue-700">Inversión</span>
                                                        <p className="text-xs text-neutral-400">{dateStr}</p>
                                                    </div>
                                                    <p className="font-medium text-sm">{inv.asset.name}</p>
                                                    <div className="flex gap-4 text-xs text-neutral-500">
                                                        <p>Precio: <span className="font-medium text-neutral-700">{formatCurrency(inv.price)}</span></p>
                                                        <p>Tokens: <span className="font-medium text-neutral-700">{formatNumber(inv.amount)} #{inv.asset.symbol}</span></p>
                                                    </div>
                                                    <div className="text-xs">
                                                        <p className="text-neutral-500">Total: <span className="font-medium text-neutral-700">{formatCurrency(inv.amount * inv.price)}</span></p>
                                                    </div>
                                                </div>
                                            );
                                        }
                                        return (
                                            <div key={item.id} className="flex flex-col gap-1.5 rounded-lg border p-3">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs px-2 py-0.5 rounded-md border bg-green-50/80 border-green-100 text-green-700">Beneficio</span>
                                                    <p className="text-xs text-neutral-400">{dateStr}</p>
                                                </div>
                                                <p className="font-medium text-sm">{item.assetName}{item.assetSymbol && <span className="font-normal text-neutral-500"> · #{item.assetSymbol}</span>}</p>
                                                <div className="flex items-center justify-between text-xs">
                                                    <p className="text-neutral-500">{item.status === "withdrawn" ? "Cobrado" : "Pendiente"}</p>
                                                    <p className="font-medium text-neutral-700">{formatCurrency(item.amount)}</p>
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
