import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Building2 } from "lucide-react";

export default function ProjectGridCard() {
    return (           
        <Card className="rounded-xl">
            <CardHeader>
                <div className="relative w-full h-44 rounded-lg bg-primary/50">
                    <div className="absolute top-2 left-2 px-4 py-2 rounded-md text-xs bg-blue-100/80 backdrop-blur-xl text-blue-600">
                        <p>Activo</p>
                    </div>

                    <div className="absolute top-2 right-2 px-4 py-2 rounded-md text-xs bg-neutral-800/80 backdrop-blur-xl text-white">
                        <p>#ASSY1</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col gap-4">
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
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                            <p className="text-neutral-500">Supply disponible:</p>
                            <p className="font-medium">20.000</p>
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
                    <Button>
                        Ver proyecto
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}