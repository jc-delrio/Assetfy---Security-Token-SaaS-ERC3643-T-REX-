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

const PortfolioListCard: React.FC<{ project: Project, investments: Investment[] }> = ({ project, investments }) => {
    const { role, company, investor } = useUser();
    const { financings } = useFinancings();
    const [expanded, setExpanded] = useState(false);
    const toggleExpanded = () => {
        setExpanded(!expanded);
    };
    const projectFinancingIds = financings.filter((f) => f.asset_id === project.id).map((f) => f.id);
    const listInvestment = investments.filter((i) => projectFinancingIds.includes(i.financing_id));
    const totalInvested = listInvestment.reduce((acc, i) => acc + (i.amount * i.price), 0);
    const financing = financings.filter((f) => f.asset_id === project.id).pop();

    const IconType = projectTypeMap[project.type].icon;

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
                    <Button focusColor={company?.color}>
                        Reclamar:
                        <span> {formatCurrency(0)}</span>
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
                        <CardTitle>Inversiones Realizadas</CardTitle>
                        {listInvestment.map((investment) => (
                            <Card key={investment.id} className="p-2 grid grid-cols-6 items-center gap-4">
                                <CardTitle>{formatCurrency(investment.amount * investment.price) || 0}</CardTitle>
                                <CardDescription>{new Date(investment.created_at).toLocaleString()}</CardDescription>
                            </Card>
                        ))}
                    </div>
                }
            </CardContent>
        </Card>
    )
}

export default PortfolioListCard;