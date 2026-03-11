import DashboardLayout from "@/components/layouts/dashboard-layout";
import ProjectList from "../components/project-list";
import ProjectStatsCard from "../components/project-stats-card";

export default function IndexPage() {
    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                {/* Stats Section */}
                <div className="w-full grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-2 transition-all">
                    <ProjectStatsCard 
                        title="Nº de proyectos" 
                        value="5" 
                    />
                    <ProjectStatsCard 
                        title="Total recaudado" 
                        value="150.000,00 €" 
                    />
                    <ProjectStatsCard 
                        title="Supply disponible" 
                        value="240.000" 
                    />
                    <ProjectStatsCard 
                        title="Rentabilidad entregada" 
                        value="10,00 %" 
                    />
                </div>

                {/* Projects List */}
                <ProjectList />
            </div>
        </DashboardLayout>
    )
}
