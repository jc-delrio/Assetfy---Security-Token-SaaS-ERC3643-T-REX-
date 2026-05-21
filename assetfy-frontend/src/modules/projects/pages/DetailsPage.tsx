import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Building2, Pencil } from "lucide-react";
import { Link, useParams, Navigate } from "react-router-dom";
import { useUser } from "@/hooks/useUser";
import { useProjects } from "@/hooks/useProjects";
import { useFinancings } from "@/hooks/useFinancings";
import { projectStatusMap } from "../utils/project-status";
import { projectTypeMap } from "../utils/project-type";
import { formatCurrency, formatNumber, formatPercentage } from "@/utils/format-number";

export default function DetailsPage() {
    const { role, company } = useUser();
    const { id } = useParams<{ id: string }>();
    const { projects, loading } = useProjects();
    const { financings } = useFinancings();

    const project = projects.find((p) => p.id === id);
    const financing = financings.find((f) => f.asset_id === id);

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-64">
                    <p className="text-neutral-500">Cargando proyecto...</p>
                </div>
            </DashboardLayout>
        );
    }

    if (!project) {
        return <Navigate to="/projects" replace />;
    }

    const TypeIcon = projectTypeMap[project.type]?.icon ?? Building2;

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-4 pb-6">
                <div className="w-full flex md:flex-row flex-col md:items-center items-start justify-between md:gap-0 gap-4">
                    <div className="flex items-center gap-3">
                        <Link to="/projects">
                            <Button variant={"outline"} size={"icon-xl"}>
                                <ArrowLeft />
                            </Button>
                        </Link>

                        <div>
                            <p className="font-medium">{project.name}</p>
                        </div>
                    </div>
                    {role === "company" && (
                        <div className="flex gap-2">
                            <Link to={`/projects/${project.id}/edit`}>
                                <Button focusColor={company?.color}>
                                    <Pencil />
                                    Editar
                                </Button>
                            </Link>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-12 gap-2">
                    <div className="md:col-span-6 col-span-12 flex flex-col gap-2">
                        <Card>
                            <CardHeader>
                                <div
                                    className="relative w-full h-80 rounded overflow-hidden"
                                    style={{
                                        backgroundColor: company?.color
                                            ? `${company.color}80`
                                            : "hsl(var(--primary) / 0.5)",
                                    }}
                                >
                                    {project.cover_image && (
                                        <img
                                            src={project.cover_image}
                                            alt={project.name}
                                            className="w-full h-full object-cover"
                                        />
                                    )}

                                    <div className="absolute top-2 left-2 px-4 py-2 rounded-md text-xs bg-blue-100/80 backdrop-blur-xl text-blue-600">
                                        <p>{projectStatusMap[project.status]?.label ?? project.status}</p>
                                    </div>

                                    <div className="absolute top-2 right-2 px-4 py-2 rounded-md text-xs bg-neutral-800/80 backdrop-blur-xl text-white">
                                        <p>#{project.symbol}</p>
                                    </div>
                                </div>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader>
                                <div className="flex items-center gap-3">
                                    <div className="flex flex-col">
                                        <p className="font-medium">{project.name}</p>
                                        <div className="flex items-center gap-2 text-neutral-500">
                                            <TypeIcon size={14} />
                                            <p className="text-sm">{projectTypeMap[project.type]?.label ?? project.type}</p>
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center justify-between">
                                        <p className="text-neutral-500">Supply disponible:</p>
                                        <p className="font-medium">{financing ? formatNumber(financing.available_supply) : "-"}</p>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className="text-neutral-500">Precio token:</p>
                                        <p className="font-medium">{financing ? formatCurrency(financing.price) : "-"}</p>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className="text-neutral-500">Rentabilidad:</p>
                                        <p className="font-medium">{formatPercentage(project.profitability)}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    Descripción
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <CardDescription>
                                    {project.description || "Sin descripción"}
                                </CardDescription>
                            </CardContent>
                        </Card>
                    </div>

                    {role === "company" && (
                        <div className="md:col-span-6 col-span-12 flex flex-col gap-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        Financiación
                                    </CardTitle>
                                    <CardDescription>
                                        <div className="flex items-center justify-between">
                                            <p>Recaudado:</p>
                                            <p className="font-medium text-neutral-900">180.000<span className="font-normal text-neutral-500">/200.000 €</span></p>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <p>Inversión mínima:</p>
                                            <p>{financing ? formatCurrency(financing.min_invest) : "-"}</p>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <p>Inversión máxima:</p>
                                            <p>{financing ? formatCurrency(financing.max_invest) : "-"}</p>
                                        </div>
                                    </CardDescription>
                                </CardHeader>
                                <Separator />
                                <CardContent>
                                    <div className="flex flex-col gap-6">
                                        <div className="flex flex-col gap-2">
                                            <div className="flex md:flex-row flex-col md:gap-0 gap-2 md:items-center items-start justify-between">
                                                <p className="text-neutral-500">#2 · Abierta el 12 de marzo de 2026</p>
                                                <p className="font-medium">80.000<span className="font-normal text-neutral-500">/100.000 €</span></p>
                                            </div>
                                            <div className="relative w-full h-2 bg-neutral-100 rounded-full">
                                                <div className="absolute w-[80%] h-2 bg-emerald-600 rounded-full"></div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex md:flex-row flex-col md:gap-0 gap-2 md:items-center items-start justify-between">
                                                <p className="text-neutral-500">#1 · Abierta el 1 de febrero de 2026</p>
                                                <p className="font-medium">100.000<span className="font-normal text-neutral-500">/100.000 €</span></p>
                                            </div>
                                            <div className="relative w-full h-2 bg-neutral-100 rounded-full">
                                                <div className="absolute w-full h-2 bg-emerald-600 rounded-full"></div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        Inversiones
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-12 md:gap-0 gap-2 items-center border rounded-lg p-4">
                                        <p className="md:col-span-6 col-span-12 font-medium">Nombre Apellido Apellido</p>
                                        <p className="md:col-span-3 col-span-6 font-medium">5.000 €</p>
                                        <p className="md:col-span-3 col-span-6 font-medium">500 <span className="font-normal text-neutral-500">#ASSY1</span></p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {role === "investor" && (
                        <div className="md:col-span-6 col-span-12 flex flex-col gap-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        Invertir
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
