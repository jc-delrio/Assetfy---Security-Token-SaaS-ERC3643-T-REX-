import DashboardLayout from "@/components/layouts/dashboard-layout";
import InvestorList from "../components/investor-list";
import StatCard from "@/components/ui/stat-card";
import { useEffect, useState } from "react";
import type { Investor } from "../types/investor";
import { getInvestors } from "@/services/supabase.service";
import { formatCurrency, formatNumber } from "@/utils/format-number";

export default function IndexPage() {

    const [investors, setInvestors] = useState<Investor[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getInvestors()
            .then(setInvestors)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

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
                        value={formatNumber(0)}
                    />
                    <StatCard 
                        title="Beneficios entregados" 
                        value={formatCurrency(0)} 
                    />
                </div>

                {/* Investors List */}
                <InvestorList investors={investors} loading={loading}/>
            </div>
        </DashboardLayout>
    )
}
