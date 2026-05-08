import { useUser } from "@/hooks/useUser";
import { useProjects } from "@/hooks/useProjects";
import { useFinancings } from "@/hooks/useFinancings";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import ProjectList from "../components/project-list";
import StatCard from "@/components/ui/stat-card";
import { formatCurrency, formatNumber, formatPercentage } from "@/utils/format-number";

export default function IndexPage() {
    const { role } = useUser();
    const { projects, loading } = useProjects();
    const { financings } = useFinancings();

    const avgProfitability = projects.length > 0
        ? projects.reduce((acc, p) => acc + p.profitability, 0) / projects.length
        : 0;

    const availableSupply = financings.reduce((acc, f) => acc + f.available_supply, 0);
    const totalFunds = financings.reduce((acc, f) => acc + f.funds, 0);

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                {/* Stats Section */}
                {role === 'company' && (
                    <div className="w-full grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-2 transition-all">
                        <StatCard
                            title="Nº de proyectos"
                            value={formatNumber(projects.length)}
                        />
                        <StatCard
                            title="Total recaudado"
                            value={formatCurrency(totalFunds)}
                        />
                        <StatCard
                            title="Supply disponible"
                            value={formatNumber(availableSupply)}
                        />
                        <StatCard
                            title="Rentabilidad media"
                            value={formatPercentage(avgProfitability)}
                        />
                    </div>
                )}

                {/* Projects List */}
                <ProjectList projects={projects} loading={loading} />
            </div>
        </DashboardLayout>
    )
}
