import DashboardLayout from "@/components/layouts/dashboard-layout";
import ProjectList from "../components/project-list";
import StatCard from "@/components/ui/stat-card";
import { useAuth } from "@/context/auth-context";

export default function IndexPage() {
    const { role } = useAuth();

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                {/* Stats Section */}
                {role === 'company' && (
                    <div className="w-full grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-2 transition-all">
                        <StatCard 
                            title="Nº de proyectos" 
                            value="5" 
                        />
                        <StatCard 
                            title="Total recaudado" 
                            value="150.000,00 €" 
                        />
                        <StatCard 
                            title="Supply disponible" 
                            value="240.000" 
                        />
                        <StatCard 
                            title="Rentabilidad entregada" 
                            value="10,00 %" 
                        />
                    </div> 
                )}

                {/* Projects List */}
                <ProjectList />
            </div>
        </DashboardLayout>
    )
}
