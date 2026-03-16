import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Button } from "@/components/ui/button";
import StatCard from "@/components/ui/stat-card";
import { Link } from "react-router-dom";

import { EllipsisVertical, FileText } from "lucide-react";
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function IndexPage() {
    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                <div className="w-full grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-2 transition-all">
                    <StatCard 
                        title="Nº de proyectos" 
                        value="5" 
                    />
                    <StatCard 
                        title="Total recaudado" 
                        value="15.000,00 €" 
                    />
                    <StatCard 
                        title="Total beneficios" 
                        value="1.500" 
                    />
                    <StatCard 
                        title="Rentabilidad media" 
                        value="10,00 %" 
                    />
                </div>

                <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-12 gap-4">
                        <div className="md:col-span-6 col-span-12 flex flex-col">
                            <p className="font-medium">Portfolio</p>
                            <p className="text-sm text-neutral-500">Visualiza el listado de tus tokens y accede a su información</p>
                        </div>

                        <Link to="/projects/create" className="md:col-span-6 col-span-12 flex md:justify-end">
                            <Button>
                                Reclamar: 0,00 €
                            </Button>
                        </Link>
                    </div>
                    <div className="flex flex-col gap-2">
                        <Card>
                            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">
                                <div className="md:col-span-4 col-span-12 flex items-center gap-4">
                                    <div>
                                        <div className="w-11 h-11 rounded-full bg-primary/50"></div>
                                    </div>

                                    <div className="flex flex-col gap-1 truncate">
                                        <CardTitle className="truncate">Proyecto</CardTitle>
                                        <CardDescription className="flex items-center gap-1">
                                            <FileText size={16}/>
                                            Documento · #ASSY1
                                        </CardDescription>
                                    </div>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Nº Tokens</CardDescription>
                                    <CardTitle>15</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Invertido</CardDescription>
                                    <CardTitle>1.500,00 €</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Beneficios</CardDescription>
                                    <CardTitle>150,00 €</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Rentabilidad</CardDescription>
                                    <CardTitle>10,00 %</CardTitle>
                                </div>

                                <div className="absolute right-4 top-0 md:top-1.5">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant={"outline"} size={"icon"}>
                                                <EllipsisVertical />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuGroup>
                                                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                <Link to="/projects/id">
                                                    <DropdownMenuItem>
                                                        Ver historial
                                                    </DropdownMenuItem>
                                                </Link>
                                                <DropdownMenuItem>
                                                    Ver detalles
                                                </DropdownMenuItem>
                                            </DropdownMenuGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">
                                <div className="md:col-span-4 col-span-12 flex items-center gap-4">
                                    <div>
                                        <div className="w-11 h-11 rounded-full bg-primary/50"></div>
                                    </div>

                                    <div className="flex flex-col gap-1 truncate">
                                        <CardTitle className="truncate">Proyecto</CardTitle>
                                        <CardDescription className="flex items-center gap-1">
                                            <FileText size={16}/>
                                            Documento · #ASSY1
                                        </CardDescription>
                                    </div>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Nº Tokens</CardDescription>
                                    <CardTitle>15</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Invertido</CardDescription>
                                    <CardTitle>1.500,00 €</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Beneficios</CardDescription>
                                    <CardTitle>150,00 €</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Rentabilidad</CardDescription>
                                    <CardTitle>10,00 %</CardTitle>
                                </div>

                                <div className="absolute right-4 top-0 md:top-1.5">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant={"outline"} size={"icon"}>
                                                <EllipsisVertical />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuGroup>
                                                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                <Link to="/projects/id">
                                                    <DropdownMenuItem>
                                                        Ver historial
                                                    </DropdownMenuItem>
                                                </Link>
                                                <DropdownMenuItem>
                                                    Ver detalles
                                                </DropdownMenuItem>
                                            </DropdownMenuGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">
                                <div className="md:col-span-4 col-span-12 flex items-center gap-4">
                                    <div>
                                        <div className="w-11 h-11 rounded-full bg-primary/50"></div>
                                    </div>

                                    <div className="flex flex-col gap-1 truncate">
                                        <CardTitle className="truncate">Proyecto</CardTitle>
                                        <CardDescription className="flex items-center gap-1">
                                            <FileText size={16}/>
                                            Documento · #ASSY1
                                        </CardDescription>
                                    </div>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Nº Tokens</CardDescription>
                                    <CardTitle>15</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Invertido</CardDescription>
                                    <CardTitle>1.500,00 €</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Beneficios</CardDescription>
                                    <CardTitle>150,00 €</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Rentabilidad</CardDescription>
                                    <CardTitle>10,00 %</CardTitle>
                                </div>

                                <div className="absolute right-4 top-0 md:top-1.5">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant={"outline"} size={"icon"}>
                                                <EllipsisVertical />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuGroup>
                                                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                <Link to="/projects/id">
                                                    <DropdownMenuItem>
                                                        Ver historial
                                                    </DropdownMenuItem>
                                                </Link>
                                                <DropdownMenuItem>
                                                    Ver detalles
                                                </DropdownMenuItem>
                                            </DropdownMenuGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">
                                <div className="md:col-span-4 col-span-12 flex items-center gap-4">
                                    <div>
                                        <div className="w-11 h-11 rounded-full bg-primary/50"></div>
                                    </div>

                                    <div className="flex flex-col gap-1 truncate">
                                        <CardTitle className="truncate">Proyecto</CardTitle>
                                        <CardDescription className="flex items-center gap-1">
                                            <FileText size={16}/>
                                            Documento · #ASSY1
                                        </CardDescription>
                                    </div>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Nº Tokens</CardDescription>
                                    <CardTitle>15</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Invertido</CardDescription>
                                    <CardTitle>1.500,00 €</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Beneficios</CardDescription>
                                    <CardTitle>150,00 €</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Rentabilidad</CardDescription>
                                    <CardTitle>10,00 %</CardTitle>
                                </div>

                                <div className="absolute right-4 top-0 md:top-1.5">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant={"outline"} size={"icon"}>
                                                <EllipsisVertical />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuGroup>
                                                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                <Link to="/projects/id">
                                                    <DropdownMenuItem>
                                                        Ver historial
                                                    </DropdownMenuItem>
                                                </Link>
                                                <DropdownMenuItem>
                                                    Ver detalles
                                                </DropdownMenuItem>
                                            </DropdownMenuGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">
                                <div className="md:col-span-4 col-span-12 flex items-center gap-4">
                                    <div>
                                        <div className="w-11 h-11 rounded-full bg-primary/50"></div>
                                    </div>

                                    <div className="flex flex-col gap-1 truncate">
                                        <CardTitle className="truncate">Proyecto</CardTitle>
                                        <CardDescription className="flex items-center gap-1">
                                            <FileText size={16}/>
                                            Documento · #ASSY1
                                        </CardDescription>
                                    </div>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Nº Tokens</CardDescription>
                                    <CardTitle>15</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Invertido</CardDescription>
                                    <CardTitle>1.500,00 €</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Beneficios</CardDescription>
                                    <CardTitle>150,00 €</CardTitle>
                                </div>

                                <div className="md:col-span-2 col-span-6 flex flex-col gap-1">
                                    <CardDescription>Rentabilidad</CardDescription>
                                    <CardTitle>10,00 %</CardTitle>
                                </div>

                                <div className="absolute right-4 top-0 md:top-1.5">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant={"outline"} size={"icon"}>
                                                <EllipsisVertical />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuGroup>
                                                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                <Link to="/projects/id">
                                                    <DropdownMenuItem>
                                                        Ver historial
                                                    </DropdownMenuItem>
                                                </Link>
                                                <DropdownMenuItem>
                                                    Ver detalles
                                                </DropdownMenuItem>
                                            </DropdownMenuGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </CardHeader>
                        </Card>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    )
}