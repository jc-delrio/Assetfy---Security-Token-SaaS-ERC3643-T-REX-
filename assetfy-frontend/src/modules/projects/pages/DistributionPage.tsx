import { useState, useEffect, useCallback } from "react";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import ProjectDistributionList from "../components/project-distribution-list";
import StatCard from "@/components/ui/stat-card";
import { useProjects } from "@/hooks/useProjects";
import { useFinancings } from "@/hooks/useFinancings";
import { getInvestmentsByAssetId, getDistributionsByAsset } from "@/services/supabase.service";
import type { Investment } from "@/types/investment";
import { addDistribution } from "@/services/contract-distribution.service";
import { formatCurrency } from "@/utils/format-number";
import type { Distribution } from "@/types/distribution";

export default function DistributionPage() {
    const { id } = useParams<{ id: string }>();
    const { projects } = useProjects();
    const { financings } = useFinancings();

    const [investments, setInvestments] = useState<Investment[]>([]);
    const [loadingInvestments, setLoadingInvestments] = useState(true);
    const [projectDistributions, setProjectDistributions] = useState<Distribution[]>([]);
    const [loadingDistributions, setLoadingDistributions] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const fetchProjectDistributions = useCallback(() => {
        if (!id) return;
        setLoadingDistributions(true);
        getDistributionsByAsset(id)
            .then(setProjectDistributions)
            .catch((error) => console.error("Error fetching distributions by asset:", error))
            .finally(() => setLoadingDistributions(false));
    }, [id]);

    useEffect(() => {
        if (!id) return;
        setLoadingInvestments(true);
        getInvestmentsByAssetId(id)
            .then(setInvestments)
            .catch((error) => console.error("Error fetching investments:", error))
            .finally(() => setLoadingInvestments(false));
    }, [id]);

    useEffect(() => {
        fetchProjectDistributions();
    }, [fetchProjectDistributions]);

    const handleAddDistribution = async () => {
        if (!amount_distribution || !project) return;

        const companyId = project.company_id;
        if (!companyId) return;

        const tokenAddress = project.address;

        const validInvestors = investors.filter((inv) => inv.address && inv.address.length > 0);
        const investorAddresses = validInvestors.map((inv) => inv.address);
        const distributions = validInvestors.map((inv) => {
            const distAmount = resumeFinancing.total_supply > 0
                ? Math.floor(((inv.tokens / resumeFinancing.total_supply) * Number(amount_distribution.replace(',', '.'))) * 100) / 100
                : 0;
            return distAmount.toString();
        });

        setSubmitting(true);
        try {
            const result = await addDistribution(companyId, tokenAddress, investorAddresses, distributions);
            console.log("Nuevo Reparto de Beneficios: ", companyId, tokenAddress, investorAddresses, distributions)
            if (result.result) {
                console.log("Distribution added successfully:", result.result);
                fetchProjectDistributions();
            }
        } finally {
            setSubmitting(false);
        }
    }

    const groupedInvestorsMap = new Map<string, {
        id: string;
        first_name: string;
        last_name: string;
        address: string;
        tokens: number;
    }>();

    investments.forEach((inv) => {
        const investorId = inv.investor_id;
        const nameData = inv.investor || { first_name: "Desconocido", last_name: "", address: "" };

        if (!groupedInvestorsMap.has(investorId)) {
            groupedInvestorsMap.set(investorId, {
                id: investorId,
                first_name: nameData.first_name,
                last_name: nameData.last_name,
                address: nameData.address || "",
                tokens: 0
            });
        }

        const current = groupedInvestorsMap.get(investorId)!;
        current.tokens += inv.amount;
    });

    const investors = Array.from(groupedInvestorsMap.values());

    const [amount_distribution, setAmount_distribution] = useState("");
    const [currency, setCurrency] = useState("EUR");

    const project = projects.find((p) => p.id === id);
    const projectFinancings = financings.filter((f) => f.asset_id === id);
    const resumeFinancing = projectFinancings.reduce((acc, financing) => {
        if (!["draft", "cancelled"].includes(financing.status)) {
            acc.total += financing.amount;
            acc.funds += financing.funds;
            acc.total_supply += financing.total_supply;
        }
        return acc;
    }, { total: 0, funds: 0, total_supply: 0 });

    if (!project) {
        return <div>Proyecto no encontrado</div>
    }

    if (projectFinancings.length === 0) {
        return <div>Financiación no encontrada</div>
    }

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

                        <div className="flex flex-col">
                            <p className="font-medium">{project.name}</p>
                            <p className="text-sm text-neutral-500">Nuevo reparto de beneficios para el token {project.symbol}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button disabled={Number(amount_distribution.replace(',', '.')) <= 0 || submitting} onClick={() => handleAddDistribution()}>
                            {submitting ? (
                                <>
                                    <Loader2 className="animate-spin" />
                                    Repartiendo...
                                </>
                            ) : (
                                "Realizar reparto"
                            )}
                        </Button>
                    </div>
                </div>

                <div className="w-full grid md:grid-cols-3 grid-cols-1 gap-2 transition-all">
                    <Card>
                        <CardHeader className="gap-2">
                            <CardDescription>Cantidad a repartir</CardDescription>
                            <div className="flex items-center gap-2">
                                <Field>
                                    <Input
                                        id="amount"
                                        type="number"
                                        placeholder="0,00"
                                        className="bg-background"
                                        value={amount_distribution}
                                        onChange={(e) => setAmount_distribution(e.target.value)}
                                    />
                                </Field>

                                <Select value={currency} onValueChange={setCurrency}>
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="EUR" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="EUR">EUR</SelectItem>
                                            <SelectItem value="USD">USD</SelectItem>
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardHeader>
                    </Card>
                    <StatCard
                        title="Cantidad por token"
                        // Truncar a 2 decimales, redondeando a favor de la empresa -> 0.338 sera 0.33:
                        value={amount_distribution && resumeFinancing.total_supply > 0 ? (Math.floor((Number(amount_distribution.replace(',', '.')) / resumeFinancing.total_supply) * 100) / 100).toFixed(2) : "0"}
                    />
                    <StatCard
                        title="Total inversores"
                        value={investors.length.toString()}
                    />
                </div>

                {loadingInvestments ? (
                    <div className="flex items-center justify-center py-12">
                        <p className="text-neutral-500">Cargando inversores...</p>
                    </div>
                ) : (
                    <ProjectDistributionList
                        investors={investors}
                        amountDistribution={amount_distribution}
                        totalSupply={resumeFinancing.total_supply}
                        currency={currency}
                    />
                )}

                {/* Repartos Realizados */}
                <div className="flex flex-col gap-4 mt-6">
                    <CardTitle>Repartos Realizados</CardTitle>
                    {loadingDistributions ? (
                        <p className="text-neutral-500 text-sm">Cargando repartos...</p>
                    ) : projectDistributions.length === 0 ? (
                        <p className="text-neutral-500 text-sm">No se han realizado repartos de beneficios todavía.</p>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {projectDistributions.map((dist) => (
                                <Card key={dist.id} className="p-3 grid grid-cols-6 items-center gap-4 border bg-neutral-50/50 dark:bg-neutral-900/20">
                                    <span className="font-semibold col-span-1 text-neutral-800 dark:text-neutral-200">Reparto</span>
                                    <span className="font-medium col-span-2">{formatCurrency(dist.total_amount) || 0}</span>
                                    <CardDescription className="col-span-3 text-right">
                                        {new Date(dist.created_at).toLocaleString()}
                                    </CardDescription>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </DashboardLayout>
    )
}
