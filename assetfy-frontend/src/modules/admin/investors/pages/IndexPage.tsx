import DashboardLayout from "@/components/layouts/dashboard-layout";
import InvestorStatsCard from "../components/investor-stats-card";
import InvestorList from "../components/investor-list";

export default function IndexPage() {
    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                {/* Stats Section */}
                <div className="w-full grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-2 transition-all">
                    <InvestorStatsCard 
                        title="Nº de inversores" 
                        value="25" 
                    />
                    <InvestorStatsCard 
                        title="Inversores activos" 
                        value="20" 
                    />
                    <InvestorStatsCard 
                        title="Tokens mintados" 
                        value="20.000" 
                    />
                    <InvestorStatsCard 
                        title="Beneficios entregados" 
                        value="20.000,00 €" 
                    />
                </div>

                {/* Investors List */}
                <InvestorList />
            </div>
        </DashboardLayout>
    )
}
