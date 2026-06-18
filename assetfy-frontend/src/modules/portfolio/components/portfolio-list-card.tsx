import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Project } from "@/types/project";
import { projectStatusMap } from "../../projects/utils/project-status";
import { projectTypeMap } from "../../projects/utils/project-type";
import { formatCurrency, formatPercentage } from "@/utils/format-number";
import { useUser } from "@/hooks/useUser";
import { useFinancings } from "@/hooks/useFinancings";
import { regionMap } from "@/utils/region-map";
import { ActionFinancingCompanyForm } from "../../projects/forms/action-financing-company-form";
import { ActionFinancingInvestorForm } from "../../projects/forms/action-financing-investor-form";
import type { Investment } from "@/types/investment";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useState } from "react";
import { useDistributions } from "@/hooks/useDistributions";
import { withdrawDistribution } from "@/services/contract-distribution.service";

const PortfolioListCard: React.FC<{ project: Project, investments: Investment[] }> = ({ project, investments }) => {
    const { role, company, investor } = useUser();
    const { financings } = useFinancings();
    const { distributions } = useDistributions();
    const [expanded, setExpanded] = useState(false);
    const toggleExpanded = () => {
        setExpanded(!expanded);
    };
    const projectFinancingIds = financings.filter((f) => f.asset_id === project.id).map((f) => f.id);
    const listInvestment = investments.filter((i) => projectFinancingIds.includes(i.financing_id));
    const totalInvested = listInvestment.reduce((acc, i) => acc + (i.amount * i.price), 0);
    const financing = financings.filter((f) => f.asset_id === project.id).pop();

    const totalDistributions = distributions
        .filter((claim) => claim.status === 'pending' && claim.distribution?.asset_id === project.id && claim.distribution?.company_id === company!.id)
        .reduce((acc, claim) => acc + claim.amount, 0);

    const claimedClaims = distributions.filter((claim) =>
        claim.status === 'withdrawn' &&
        claim.distribution?.asset_id === project.id &&
        claim.distribution?.company_id === company!.id
    );

    const actions = [
        ...listInvestment.map((inv) => ({
            id: inv.id,
            actionType: "Inversión" as const,
            amount: inv.amount * inv.price,
            date: new Date(inv.created_at),
            bgColor: "bg-blue-50/80 border-blue-100 text-blue-800 dark:bg-blue-950/20 dark:border-blue-900/30 dark:text-blue-300"
        })),
        ...claimedClaims.map((claim) => ({
            id: claim.id,
            actionType: "Beneficio" as const,
            amount: claim.amount,
            date: claim.withdrawn_at ? new Date(claim.withdrawn_at) : new Date(claim.created_at),
            bgColor: "bg-green-50/80 border-green-100 text-green-800 dark:bg-green-950/20 dark:border-green-900/30 dark:text-green-300"
        }))
    ].sort((a, b) => b.date.getTime() - a.date.getTime());

    const IconType = projectTypeMap[project.type].icon;

    const handleWithdraw = async () => {
        if (!investor) return;

        const result = await withdrawDistribution(investor.id, project.address);
        console.log("Retirada de Beneficios: ", investor.id, project.address)
        if (result.result) {
            console.log("Withdraw distribution successfull:", result.result);
        }
    };

    if (!company) return;

    return (
        <Card>
            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">

                <div className="md:col-span-3 col-span-12 flex items-center gap-3">
                    <div className="flex flex-col gap-1 cursor-pointer" onClick={toggleExpanded}>
                        {expanded ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                    </div>
                    <div className="flex flex-col gap-1 truncate">
                        <CardTitle className="truncate">{project.name}</CardTitle>
                        <CardDescription className="flex items-center gap-1 truncate">
                            <IconType size={16} />
                            {projectTypeMap[project.type]?.label} · #{project.symbol}
                        </CardDescription>
                    </div>
                </div>

                {financing && (
                    <div className="md:col-span-2 col-span-12 flex flex-col gap-1">
                        <CardDescription>Invertido</CardDescription>
                        <CardTitle>
                            {formatCurrency(totalInvested) || 0}
                        </CardTitle>
                    </div>
                )}

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Rentabilidad</CardDescription>
                    <CardTitle>{formatPercentage(project.profitability)}</CardTitle>
                </div>

                <div className="md:col-span-1 col-span-6 flex flex-col gap-1">
                    <CardDescription>Región</CardDescription>
                    <CardTitle className="truncate">{regionMap[project.region]?.label}</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6">
                    <Badge variant={projectStatusMap[project.status]?.variant}>
                        {projectStatusMap[project.status]?.label}
                    </Badge>
                </div>

                <div className="md:col-span-2 col-span-6">
                    <Button focusColor={company?.color} disabled={totalDistributions == 0} onClick={() => handleWithdraw()}>
                        Reclamar:
                        <span> {formatCurrency(totalDistributions || 0)}</span>
                    </Button>
                </div>

                <div className="absolute right-4 top-0 md:top-1.5">
                    {role === "company" ?
                        <ActionFinancingCompanyForm userId={company.id} company={company} project={project} financing={financing!} />
                        :
                        <ActionFinancingInvestorForm companyId={company.id} userId={investor!.id} project={project} financing={financing!} />
                    }
                </div>

            </CardHeader>
            <CardContent>
                {expanded &&
                    <div className="flex flex-col gap-4">
                        <CardTitle>Acciones Realizadas</CardTitle>
                        {actions.map((action) => (
                            <Card key={action.id} className={`p-3 grid grid-cols-6 items-center gap-4 border ${action.bgColor}`}>
                                <span className="font-semibold col-span-1">{action.actionType}</span>
                                <span className="font-medium col-span-2">{formatCurrency(action.amount) || 0}</span>
                                <CardDescription className="col-span-3 text-right">
                                    {action.date.toLocaleString()}
                                </CardDescription>
                            </Card>
                        ))}
                    </div>
                }
            </CardContent>
        </Card>
    )
}

export default PortfolioListCard;