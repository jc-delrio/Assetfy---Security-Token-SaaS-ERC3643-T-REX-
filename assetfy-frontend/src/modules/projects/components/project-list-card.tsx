import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Project } from "@/types/project";
import { projectStatusMap } from "../utils/project-status";
import { projectTypeMap } from "../utils/project-type";
import { formatCurrency, formatPercentage } from "@/utils/format-number";
import { useUser } from "@/hooks/useUser";
import { useFinancings } from "@/hooks/useFinancings";
import { regionMap } from "@/utils/region-map";
import { ActionFinancingCompanyForm } from "../forms/action-financing-company-form";
import { ActionFinancingInvestorForm } from "../forms/action-financing-investor-form";

const ProjectListCard: React.FC<{ project: Project }> = ({ project }) => {
    const { role, company, investor } = useUser();
    const { financings } = useFinancings();
    const totalAmount = financings.filter((f) => f.asset_id === project.id).reduce((acc, f) => acc + f.amount, 0);
    const realFunds = financings.filter((f) => f.asset_id === project.id).reduce((acc, f) => acc + f.funds, 0);
    const totalFunds = financings.filter((f) => f.asset_id === project.id).reduce((acc, f) => {
        if (f.status === "completed") return acc + f.amount;
        return acc + f.funds;
    }, 0);
    const financing = financings.filter((f) => f.asset_id === project.id).pop();
    const IconType = projectTypeMap[project.type].icon;

    if (!company) return;

    return (
        <Card>
            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">
                <div className="md:col-span-3 col-span-12 flex flex-col gap-1 truncate">
                    <CardTitle className="truncate">{project.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1">
                        <IconType size={16} />
                        {projectTypeMap[project.type]?.label} · #{project.symbol}
                    </CardDescription>
                </div>

                {financing && (
                    <div className="md:col-span-3 col-span-12 flex flex-col gap-1">
                        <CardDescription>Recaudado</CardDescription>
                        <CardTitle>
                            {formatCurrency(totalFunds) || 0}
                            <span className="font-light text-neutral-500">/
                                {formatCurrency(totalAmount || 0)}
                            </span>
                            {totalFunds - realFunds > 0 && <span className="font-light text-neutral-500 hidden md:block text-orange-600 opacity-80">
                                <Badge variant="secondary" className="bg-orange-100">{formatCurrency(totalFunds - realFunds)} autofinanciados</Badge>
                            </span>}
                        </CardTitle>
                    </div>
                )}

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Rentabilidad</CardDescription>
                    <CardTitle>{formatPercentage(project.profitability)}</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                    <CardDescription>Región</CardDescription>
                    <CardTitle>{regionMap[project.region]?.label}</CardTitle>
                </div>

                <div className="md:col-span-2 col-span-6">
                    <Badge variant={projectStatusMap[project.status]?.variant}>
                        {projectStatusMap[project.status]?.label}
                    </Badge>
                </div>

                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    {role === "company" ?
                        <ActionFinancingCompanyForm userId={company.id} company={company} project={project} financing={financing!} />
                        :
                        <ActionFinancingInvestorForm companyId={company.id} userId={investor!.id} project={project} financing={financing!} />
                    }
                </div>
            </CardHeader>
        </Card>
    )
}

export default ProjectListCard;