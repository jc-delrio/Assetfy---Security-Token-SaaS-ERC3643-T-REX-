import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import FormCard from "@/components/ui/form-card";
import { CreateProjectForm } from "../forms/create-project-form";

export default function CreatePage() {
    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                <div className="w-full flex md:flex-row flex-col md:items-center items-start justify-between md:gap-0 gap-4">
                    <div className="flex items-center gap-3">
                        <Link to="/projects">
                            <Button variant={"outline"} size={"icon-xl"}>
                                <ArrowLeft />
                            </Button>
                        </Link>

                        <div className="flex flex-col">
                            <p className="font-medium">Nuevo proyecto</p>
                        </div>
                    </div>
                </div>

                <FormCard
                    title="Proyecto"
                    description="Completa la información del proyecto"
                >
                    <CreateProjectForm />
                </FormCard>
            </div>
        </DashboardLayout>
    );
}
