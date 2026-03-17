import DashboardLayout from "@/components/layouts/dashboard-layout";
import InvestorList from "../components/investor-list";
import StatCard from "@/components/ui/stat-card";

export default function IndexPage() {
    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                {/* Stats Section */}
                <div className="w-full grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-2 transition-all">
                    <StatCard 
                        title="Nº de inversores" 
                        value="25" 
                    />
                    <StatCard 
                        title="Inversores activos" 
                        value="20" 
                    />
                    <StatCard 
                        title="Tokens mintados" 
                        value="20.000" 
                    />
                    <StatCard 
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
