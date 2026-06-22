import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Building2, Pencil, Receipt } from "lucide-react";
import { Link, useParams, Navigate } from "react-router-dom";
import { useUser } from "@/hooks/useUser";
import { useProjects } from "@/hooks/useProjects";
import { useFinancings } from "@/hooks/useFinancings";
import { useDistributions } from "@/hooks/useDistributions";
import { getInvestmentsByAssetId } from "@/services/supabase.service";
import { getInvestorInvestments, type InvestorInvestment } from "@/services/contracts-sto.service";
import { projectStatusMap } from "../utils/project-status";
import { projectTypeMap } from "../utils/project-type";
import { formatCurrency, formatNumber, formatPercentage } from "@/utils/format-number";
import type { Investment } from "@/types/investment";

export default function DetailsPage() {
    const { role, company, investor } = useUser();
    const { id } = useParams<{ id: string }>();
    const { projects, loading } = useProjects();
    const { financings } = useFinancings();
    const { distributions } = useDistributions();
    const [investments, setInvestments] = useState<Investment[]>([]);
    const [myInvestments, setMyInvestments] = useState<InvestorInvestment[]>([]);

    const project = projects.find((p) => p.id === id);
    const financing = financings.find((f) => f.asset_id === id);

    const projectFinancings = financings
        .filter((f) => f.asset_id === id)
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    const financingIndexMap = new Map(
        projectFinancings.map((f, i) => [f.id, i + 1])
    );

    const totalAmount = projectFinancings.reduce((sum, f) => sum + f.amount, 0);
    const totalFunds = projectFinancings.reduce((acc, f) => {
        if (f.status === "completed") return acc + f.amount;
        return acc + f.funds;
    }, 0);

    useEffect(() => {
        if (!id || role !== "company") return;
        getInvestmentsByAssetId(id)
            .then(setInvestments)
            .catch((error) => console.error("Error fetching investments:", error));
    }, [id, role]);

    useEffect(() => {
        if (role !== "investor" || !investor?.id) return;
        getInvestorInvestments(investor.id)
            .then(setMyInvestments)
            .catch((error) => console.error("Error fetching investor investments:", error));
    }, [role, investor?.id]);

    // Inversiones del inversor que pertenecen a las financiaciones de este proyecto
    const myProjectInvestments = myInvestments.filter((inv) => financingIndexMap.has(inv.financing_id));

    // Beneficios (rendimientos) recibidos por el inversor en este proyecto
    const myProjectYields = distributions.filter(
        (claim) => claim.status === "withdrawn" && claim.distribution?.asset_id === id
    );

    // Historial combinado de inversiones y beneficios ordenado por fecha (más reciente primero)
    type HistoryItem =
        | { kind: "investment"; id: string; date: Date; investment: InvestorInvestment }
        | { kind: "yield"; id: string; date: Date; amount: number };

    const historyItems: HistoryItem[] = [
        ...myProjectInvestments.map((inv) => ({
            kind: "investment" as const,
            id: inv.id,
            date: new Date(inv.created_at),
            investment: inv,
        })),
        ...myProjectYields.map((claim) => ({
            kind: "yield" as const,
            id: claim.id,
            date: claim.withdrawn_at ? new Date(claim.withdrawn_at) : new Date(claim.created_at),
            amount: claim.amount,
        })),
    ].sort((a, b) => b.date.getTime() - a.date.getTime());

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-64">
                    <p className="text-neutral-500">Cargando proyecto...</p>
                </div>
            </DashboardLayout>
        );
    }

    if (!project) {
        return <Navigate to="/projects" replace />;
    }

    const TypeIcon = projectTypeMap[project.type]?.icon ?? Building2;

    const financingCard = (
        <Card>
            <CardHeader>
                <CardTitle>
                    Financiación
                </CardTitle>
                <CardDescription>
                    <div className="flex items-center justify-between">
                        <p>Recaudado:</p>
                        <p className="font-medium text-neutral-900">{formatCurrency(totalFunds).replace("€", "").trim()}<span className="font-normal text-neutral-500">/{formatCurrency(totalAmount)}</span></p>
                    </div>
                </CardDescription>
            </CardHeader>
            <Separator />
            <CardContent>
                {projectFinancings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                        <Receipt size={36} strokeWidth={1} className="text-neutral-300 mb-3" />
                        <p className="text-neutral-500 font-medium text-sm">No hay financiaciones</p>
                        <p className="text-neutral-400 text-xs mt-1">Aún no se han registrado financiaciones en este proyecto</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-6">
                        {[...projectFinancings].reverse().map((fin) => {
                            const index = financingIndexMap.get(fin.id) ?? 0;
                            const progress = fin.amount > 0 ? Math.min((fin.funds / fin.amount) * 100, 100) : 0;
                            const autoFunds = fin.status === "completed" ? fin.amount - fin.funds : 0;
                            const autoProgress = autoFunds > 0 ? Math.min(autoFunds / fin.amount * 100, 100) : 0;
                            const d = new Date(fin.created_at);
                            const dateStr = `${d.getDate()} ${d.toLocaleDateString("es-ES", { month: "long" })} ${d.getFullYear()}`;
                            return (
                                <div key={fin.id} className="flex flex-col gap-2">
                                    <div className="flex md:flex-row flex-col md:gap-0 gap-2 md:items-center items-start justify-between">
                                        <p className="text-neutral-500">#{index} · {dateStr}</p>
                                        <p className="font-medium">{formatCurrency(fin.funds).replace("€", "").trim()}<span className="font-normal text-neutral-500">/{formatCurrency(fin.amount)}</span></p>
                                    </div>
                                    <div className="relative w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                                        <div
                                            className="absolute top-0 left-0 h-2 bg-emerald-600"
                                            style={{ width: `${progress}%` }}
                                        />
                                        {autoProgress > 0 && (
                                            <div
                                                className="absolute top-0 left-0 h-2 bg-orange-600"
                                                style={{
                                                    width: `${autoProgress}%`,
                                                    left: `${progress}%`,
                                                    opacity: 0.7
                                                }}
                                            />
                                        )}
                                    </div>
                                    <div className="flex gap-4 text-xs text-neutral-500">
                                        <p>Precio: <span className="font-medium text-neutral-700">{formatCurrency(fin.price)}</span></p>
                                        <p>Mín: <span className="font-medium text-neutral-700">{formatCurrency(fin.min_invest * fin.price)}</span></p>
                                        <p>Máx: <span className="font-medium text-neutral-700">{formatCurrency(fin.max_invest * fin.price)}</span></p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    );

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-4 pb-6">
                <div className="w-full flex md:flex-row flex-col md:items-center items-start justify-between md:gap-0 gap-4">
                    <div className="flex items-center gap-3">
                        <Link to="/projects">
                            <Button variant={"outline"} size={"icon-xl"}>
                                <ArrowLeft />
                            </Button>
                        </Link>

                        <div>
                            <p className="font-medium">{project.name}</p>
                        </div>
                    </div>
                    {role === "company" && (
                        <div className="flex gap-2">
                            <Link to={`/projects/${project.id}/edit`}>
                                <Button focusColor={company?.color}>
                                    <Pencil />
                                    Editar
                                </Button>
                            </Link>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-12 gap-2">
                    <div className="md:col-span-6 col-span-12 flex flex-col gap-2">
                        <Card>
                            <CardHeader>
                                <div
                                    className="relative w-full h-80 rounded overflow-hidden"
                                    style={{
                                        backgroundColor: company?.color
                                            ? `${company.color}80`
                                            : "hsl(var(--primary) / 0.5)",
                                    }}
                                >
                                    {project.cover_image && (
                                        <img
                                            src={project.cover_image}
                                            alt={project.name}
                                            className="w-full h-full object-cover"
                                        />
                                    )}

                                    <div className="absolute top-2 left-2 px-4 py-2 rounded-md text-xs bg-blue-100/80 backdrop-blur-xl text-blue-600">
                                        <p>{projectStatusMap[project.status]?.label ?? project.status}</p>
                                    </div>

                                    <div className="absolute top-2 right-2 px-4 py-2 rounded-md text-xs bg-neutral-800/80 backdrop-blur-xl text-white">
                                        <p>#{project.symbol}</p>
                                    </div>
                                </div>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader>
                                <div className="flex items-center gap-3">
                                    <div className="flex flex-col">
                                        <p className="font-medium">{project.name}</p>
                                        <div className="flex items-center gap-2 text-neutral-500">
                                            <TypeIcon size={14} />
                                            <p className="text-sm">{projectTypeMap[project.type]?.label ?? project.type}</p>
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center justify-between">
                                        <p className="text-neutral-500">Supply disponible:</p>
                                        <p className="font-medium">{financing ? formatNumber(financing.available_supply) : "-"}</p>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className="text-neutral-500">Precio token:</p>
                                        <p className="font-medium">{financing ? formatCurrency(financing.price) : "-"}</p>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className="text-neutral-500">Rentabilidad:</p>
                                        <p className="font-medium">{formatPercentage(project.profitability)}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    Descripción
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <CardDescription>
                                    {project.description || "Sin descripción"}
                                </CardDescription>
                            </CardContent>
                        </Card>
                    </div>

                    {role === "company" && (
                        <div className="md:col-span-6 col-span-12 flex flex-col gap-2">
                            {financingCard}
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        Inversiones
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {investments.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-8 text-center">
                                            <Receipt size={36} strokeWidth={1} className="text-neutral-300 mb-3" />
                                            <p className="text-neutral-500 font-medium text-sm">No hay inversiones</p>
                                            <p className="text-neutral-400 text-xs mt-1">Aún no se han registrado inversiones en este proyecto</p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            {investments.map((inv) => (
                                                <div key={inv.id} className="flex flex-col border rounded-lg p-4 gap-2">
                                                    <div className="flex items-center justify-between">
                                                        <p className="font-medium">{inv.investor.first_name} {inv.investor.last_name}</p>
                                                        <p className="text-xs text-neutral-400">#{financingIndexMap.get(inv.financing_id) ?? "-"} · {(() => { const d = new Date(inv.created_at); return `${d.getDate()} ${d.toLocaleDateString("es-ES", { month: "long" })} ${d.getFullYear()}`; })()}</p>
                                                    </div>
                                                    <div className="grid grid-cols-12 gap-2">
                                                        <div className="md:col-span-4 col-span-6">
                                                            <p className="text-xs text-neutral-500">Precio</p>
                                                            <p className="font-medium">{formatCurrency(inv.price)}</p>
                                                        </div>
                                                        <div className="md:col-span-4 col-span-6">
                                                            <p className="text-xs text-neutral-500">Tokens</p>
                                                            <p className="font-medium">{formatNumber(inv.amount)} <span className="font-normal text-neutral-500">#{project.symbol}</span></p>
                                                        </div>
                                                        <div className="md:col-span-4 col-span-12">
                                                            <p className="text-xs text-neutral-500">Total</p>
                                                            <p className="font-medium">{formatCurrency(inv.amount * inv.price)}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {role === "investor" && (
                        <div className="md:col-span-6 col-span-12 flex flex-col gap-2">
                            {financingCard}
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        Mi historial
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {historyItems.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-8 text-center">
                                            <Receipt size={36} strokeWidth={1} className="text-neutral-300 mb-3" />
                                            <p className="text-neutral-500 font-medium text-sm">No hay movimientos</p>
                                            <p className="text-neutral-400 text-xs mt-1">Aún no has invertido ni recibido beneficios en este proyecto</p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            {historyItems.map((item) => {
                                                const dateStr = `${item.date.getDate()} ${item.date.toLocaleDateString("es-ES", { month: "long" })} ${item.date.getFullYear()}`;
                                                if (item.kind === "investment") {
                                                    const inv = item.investment;
                                                    return (
                                                        <div key={item.id} className="flex flex-col border rounded-lg p-4 gap-2">
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-xs px-2 py-0.5 rounded-md border bg-blue-50/80 border-blue-100 text-blue-700">Inversión</span>
                                                                <p className="text-xs text-neutral-400">#{financingIndexMap.get(inv.financing_id) ?? "-"} · {dateStr}</p>
                                                            </div>
                                                            <div className="grid grid-cols-12 gap-2">
                                                                <div className="md:col-span-4 col-span-6">
                                                                    <p className="text-xs text-neutral-500">Precio</p>
                                                                    <p className="font-medium">{formatCurrency(inv.price)}</p>
                                                                </div>
                                                                <div className="md:col-span-4 col-span-6">
                                                                    <p className="text-xs text-neutral-500">Tokens</p>
                                                                    <p className="font-medium">{formatNumber(inv.amount)} <span className="font-normal text-neutral-500">#{project.symbol}</span></p>
                                                                </div>
                                                                <div className="md:col-span-4 col-span-12">
                                                                    <p className="text-xs text-neutral-500">Total</p>
                                                                    <p className="font-medium">{formatCurrency(inv.amount * inv.price)}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <div key={item.id} className="flex flex-col border rounded-lg p-4 gap-2">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs px-2 py-0.5 rounded-md border bg-green-50/80 border-green-100 text-green-700">Beneficio</span>
                                                            <p className="text-xs text-neutral-400">{dateStr}</p>
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <p className="text-xs text-neutral-500">Recibido</p>
                                                            <p className="font-medium">{formatCurrency(item.amount)}</p>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
