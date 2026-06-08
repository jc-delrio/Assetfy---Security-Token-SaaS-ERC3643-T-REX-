import StatCard from "@/components/ui/stat-card";
import { formatCurrency, formatNumber, formatPercentage } from "@/utils/format-number";
import type { Project } from "@/types/project";
import type { Investment } from "@/types/investment";
import type { Financing } from "@/types/financing";

type PortfolioHeaderProps = {
    projects: Project[];
    investments: Investment[];
    financings: Financing[];
};

export default function PortfolioHeader({ projects, investments, financings }: PortfolioHeaderProps) {
    let totalInvestedForProfitability = 0;
    let totalWeightedProfitability = 0;

    projects.forEach((p) => {
        const projectFinancings = financings.filter((f) => f.asset_id === p.id);
        const financingIds = projectFinancings.map((f) => f.id);
        const projectInvestments = investments.filter((i) => financingIds.includes(i.financing_id));
        const projectInvested = projectInvestments.reduce((acc, i) => acc + i.amount * i.price, 0);
        totalInvestedForProfitability += projectInvested;
        totalWeightedProfitability += projectInvested * p.profitability;
    });

    const avgProfitability = totalInvestedForProfitability > 0
        ? totalWeightedProfitability / totalInvestedForProfitability
        : 0;

    const totalInvested = investments.reduce((acc, i) => acc + i.amount * i.price, 0);

    return (
        <div className="w-full grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-2 transition-all">
            <StatCard
                title="Nº de proyectos"
                value={formatNumber(projects.length)}
            />
            <StatCard
                title="Total invertido"
                value={formatCurrency(totalInvested)}
            />
            <StatCard
                title="Rentabilidad media"
                value={formatPercentage(avgProfitability)}
            />
        </div>
    )
}
