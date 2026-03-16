import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Building2, FileText } from "lucide-react";
import { Link } from "react-router-dom";

export default function DetailsPage() {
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

                        <div className="flex flex-col">
                            <p className="font-medium">Título del proyecto</p>
                            <p className="text-sm text-neutral-500">Vista detalle de #DOC1</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button>
                            Editar
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-6 flex flex-col gap-2">
                        <Card>
                            <CardHeader>
                                <div className="relative w-full h-80 rounded bg-primary/50">
                                    <div className="absolute top-2 left-2 px-4 py-2 rounded-md text-xs bg-blue-100/80 backdrop-blur-xl text-blue-600">
                                        <p>Activo</p>
                                    </div>

                                    <div className="absolute top-2 right-2 px-4 py-2 rounded-md text-xs bg-neutral-800/80 backdrop-blur-xl text-white">
                                        <p>#ASSY1</p>
                                    </div>
                                </div>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader>
                                <div className="flex items-center gap-3">
                                    <div>
                                        <div className="w-10 h-10 rounded-full bg-primary/50"></div>
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="font-medium">Nombre del proyecto</p>
                                        <div className="flex items-center gap-2 text-neutral-500">
                                            <Building2 size={14} />
                                            <p className="text-sm">Inmobiliario</p>
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center justify-between">
                                        <p className="text-neutral-500">Supply disponible:</p>
                                        <p className="font-medium">20.000<span className="text-neutral-500 font-light">/100.000</span></p>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className="text-neutral-500">Precio token:</p>
                                        <p className="font-medium">100,00 €</p>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className="text-neutral-500">Rentabilidad:</p>
                                        <p className="font-medium">20,00 %</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    Documentos
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <FileText size={18} />
                                            <p className="font-medium">Whitepaper</p>
                                        </div>
                                        <p className="text-neutral-500 text-sm font-light hover:underline">Ver documento</p>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <FileText size={18} />
                                            <p className="font-medium">Document</p>
                                        </div>
                                        <p className="text-neutral-500 text-sm font-light hover:underline">Ver documento</p>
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
                                    Descripción sobre el funcionamiento del proyecto. sobre el funcionamiento del proyecto sobre el funcionamiento del proyecto sobre el funcionamiento del proyecto sobre el funcionamiento del proyecto sobre el funcionamiento del proyecto.
                                </CardDescription>
                            </CardContent>
                        </Card>
                    </div>
                    <Card className="col-span-6">
                        <CardHeader>
                            <CardTitle>
                                Inversiones
                            </CardTitle>
                        </CardHeader>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    );
}
