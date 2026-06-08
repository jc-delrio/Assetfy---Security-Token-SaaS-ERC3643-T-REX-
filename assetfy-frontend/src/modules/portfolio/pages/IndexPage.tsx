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

    const userInvestments = investments.filter((i) => i.investor_id === user?.id);

    const investedProjects = projects.filter((p) =>
        financings.some((f) =>
            f.asset_id === p.id &&
            userInvestments.some((i) => i.financing_id === f.id)
        )
    );

    const totalClaimable = distributions.reduce((sum, dist) => {
        if (role === "investor" && investor?.address) {
            const investorAddr = investor.address.toLowerCase();
            const idx = (dist.investors || []).findIndex(
                (addr) => addr.toLowerCase() === investorAddr
            );
            if (idx !== -1) {
                return sum + (dist.distributions[idx] || 0);
            }
        }
        return sum;
    }, 0);

    const handleWithdrawMultiple = async () => {
        if (!user?.id || distributions.length === 0) return;
        const tokens = distributions
            .map((dist) => {
                const proj = projects.find((p) => p.id === dist.asset_id);
                return proj?.address;
            })
            .filter((addr): addr is string => !!addr);
        const uniqueTokens = [...new Set(tokens)];
        if (uniqueTokens.length === 0) return;
        const result = await withdrawMultipleDistributions(user.id, uniqueTokens);
        if (result.result) {
            await refreshDistributions();
        }
    }

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                <PortfolioHeader projects={investedProjects} investments={userInvestments} financings={financings} />

                <div className="md:col-span-6 col-span-12 flex md:justify-end">
                    <Button focusColor={company?.color} onClick={handleWithdrawMultiple} disabled={totalClaimable <= 0}>
                        Reclamar Todo: {formatCurrency(totalClaimable)}
                    </Button>
                </div>

                <PortfolioList projects={investedProjects} financings={financings} investments={userInvestments} loading={loading} />
            </div>
        </DashboardLayout>
    )
}