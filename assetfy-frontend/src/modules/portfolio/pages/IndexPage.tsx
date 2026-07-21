import { useState } from "react";
import { toast } from "sonner";
import { useUser } from "@/hooks/useUser";
import { useProjects } from "@/hooks/useProjects";
import { useFinancings } from "@/hooks/useFinancings";
import { useInvestments } from "@/hooks/useInvestments";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import PortfolioList from "@/modules/portfolio/components/portfolio-list";
import PortfolioHeader from "@/modules/portfolio/components/portfolio-header";
import { Button } from "@/components/ui/button";
import { withdrawMultipleDistributions } from "@/services/contract-distribution.service";
import { useDistributions } from "@/hooks/useDistributions";
import { formatCurrency } from "@/utils/format-number";

export default function IndexPage() {
    const { user, company, investor, role } = useUser();
    const { projects, loading } = useProjects();
    const { financings } = useFinancings();
    const { investments } = useInvestments();
    const { distributions, refreshDistributions } = useDistributions();
    const [isWithdrawing, setIsWithdrawing] = useState(false);

    const userInvestments = investments.filter((i) => i.investor_id === user?.id);

    const investedProjects = projects.filter((p) =>
        financings.some((f) =>
            f.asset_id === p.id &&
            userInvestments.some((i) => i.financing_id === f.id)
        )
    );

    const totalClaimable = distributions
        .filter((claim) => claim.status === "pending")
        .reduce((sum, claim) => sum + claim.amount, 0);

    const handleWithdrawMultiple = async () => {
        if (!user?.id || distributions.length === 0) return;
        const tokens = distributions
            .filter((claim) => claim.status === "pending")
            .map((claim) => {
                const proj = projects.find((p) => p.id === claim.distribution?.asset_id);
                return proj?.address;
            })
            .filter((addr): addr is string => !!addr);
        const uniqueTokens = [...new Set(tokens)];
        if (uniqueTokens.length === 0) return;

        setIsWithdrawing(true);
        try {
            const result = await withdrawMultipleDistributions(user.id, uniqueTokens);
            if (result.result) {
                toast.success("Todos los beneficios reclamados con éxito");
                await refreshDistributions();
            } else {
                toast.error("Error al reclamar los beneficios");
            }
        } catch (error) {
            toast.error("Error al reclamar los beneficios");
        } finally {
            setIsWithdrawing(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                <PortfolioHeader projects={investedProjects} investments={userInvestments} financings={financings} />

                <PortfolioList
                    projects={investedProjects}
                    financings={financings}
                    investments={userInvestments}
                    loading={loading}
                    actions={
                        <Button focusColor={company?.color} onClick={handleWithdrawMultiple} disabled={totalClaimable <= 0 || isWithdrawing}>
                            {isWithdrawing ? "Reclamando..." : `Reclamar Todo: ${formatCurrency(totalClaimable)}`}
                        </Button>
                    }
                />
            </div>
        </DashboardLayout>
    )
}