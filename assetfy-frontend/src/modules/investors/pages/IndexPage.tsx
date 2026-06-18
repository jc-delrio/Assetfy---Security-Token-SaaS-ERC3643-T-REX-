import DashboardLayout from "@/components/layouts/dashboard-layout";
import InvestorList from "../components/investor-list";
import StatCard from "@/components/ui/stat-card";
import { useEffect, useState } from "react";
import type { Investor } from "../../../types/investor";
import { getInvestors } from "@/services/supabase.service";
import { getInvestorStats, type InvestorStats } from "@/services/contracts-sto.service";
import { useUser } from "@/hooks/useUser";
import { formatCurrency, formatNumber } from "@/utils/format-number";

export default function IndexPage() {
    const { company } = useUser();
    const [investors, setInvestors] = useState<Investor[]>([]);
    const [investorStats, setInvestorStats] = useState<InvestorStats>({});
    const [totalTokensMinted, setTotalTokensMinted] = useState(0);
    const [totalDistributions, setTotalDistributions] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getInvestors()
            .then(setInvestors)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (!company?.id) return;
        getInvestorStats(company.id)
            .then(({ stats, totalTokensMinted, totalDistributions }) => {
                setInvestorStats(stats);
                setTotalTokensMinted(totalTokensMinted);
                setTotalDistributions(totalDistributions);
            })
            .catch(console.error);
    }, [company?.id]);

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                {/* Stats Section */}
                <div className="w-full grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-2 transition-all">
                    <StatCard
                        title="Nº de inversores"
                        value={formatNumber(investors.length)}
                    />
                    <StatCard
                        title="Inversores activos"
                        value={formatNumber(
                            investors.filter(i => i.status === "active").length
                        )}
                    />
                    <StatCard
                        title="Tokens mintados"
                        value={formatNumber(totalTokensMinted)}
                    />
                    <StatCard
                        title="Beneficios entregados"
                        value={formatCurrency(totalDistributions)}
                    />
                </div>

                {/* Investors List */}
                <InvestorList investors={investors} investorStats={investorStats} loading={loading} />
            </div>
        </DashboardLayout>
    )
}
