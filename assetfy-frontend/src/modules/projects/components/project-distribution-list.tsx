import ProjectDistributionListCard from "./project-distribution-list-card";

interface ProjectDistributionListProps {
    investors: Array<{
        id: string;
        first_name: string;
        last_name: string;
        tokens: number;
    }>;
    amountDistribution: string;
    totalSupply: number;
    currency: string;
}

export default function ProjectDistributionList({
    investors,
    amountDistribution,
    totalSupply,
    currency
}: ProjectDistributionListProps) {
    if (investors.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center border rounded-lg bg-background">
                <p className="text-neutral-500 font-medium">No hay inversores para este reparto</p>
                <p className="text-neutral-400 text-sm mt-1">Aún no se han registrado inversiones en este proyecto</p>
            </div>
        );
    }

    return (
        <div className="w-full flex flex-col gap-2 transition-all">
            {investors.map((inv) => {
                const name = `${inv.first_name} ${inv.last_name}`;
                const distAmount = amountDistribution && totalSupply > 0
                    ? Math.floor(((inv.tokens / totalSupply) * Number(amountDistribution.replace(',', '.'))) * 100) / 100
                    : 0;

                const amountText = `${distAmount.toFixed(2)} ${currency}`;

                return (
                    <ProjectDistributionListCard
                        key={inv.id}
                        name={name}
                        amount={amountText}
                        tokens={inv.tokens.toString()}
                    />
                );
            })}
        </div>
    );
}

