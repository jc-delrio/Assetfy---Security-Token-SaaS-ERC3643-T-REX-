import { useUser } from "@/hooks/useUser";
import { useProjects } from "@/hooks/useProjects";
import { useFinancings } from "@/hooks/useFinancings";
import { useInvestments } from "@/hooks/useInvestments";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import PortfolioList from "@/modules/portfolio/components/portfolio-list";
import PortfolioHeader from "@/modules/portfolio/components/portfolio-header";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function IndexPage() {
    const { user, company } = useUser();
    const { projects, loading } = useProjects();
    const { financings } = useFinancings();
    const { investments } = useInvestments();
    const userInvestments = investments.filter((i) => i.investor_id === user?.id);

    const investedProjects = projects.filter((p) =>
        financings.some((f) =>
            f.asset_id === p.id &&
            userInvestments.some((i) => i.financing_id === f.id)
        )
    );

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                <PortfolioHeader projects={investedProjects} investments={userInvestments} financings={financings} />

                <Link to="/projects/create" className="md:col-span-6 col-span-12 flex md:justify-end">
                    <Button focusColor={company?.color}>
                        Reclamar: 0,00 €
                    </Button>
                </Link>

                <PortfolioList projects={investedProjects} financings={financings} investments={userInvestments} loading={loading} />
            </div>
        </DashboardLayout>
    )
}