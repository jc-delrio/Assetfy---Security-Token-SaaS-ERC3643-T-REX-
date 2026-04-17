import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Building2 } from "lucide-react";
import { projectStatusMap } from "../utils/project-status";
import { projectTypeMap } from "../utils/project-type";
import { formatCurrency, formatNumber, formatPercentage } from "@/utils/format-number";
import type { Project } from "../types/project";
import { Link } from "react-router-dom";
import { useCompany } from "@/modules/market/hooks/use-company";

type ProjectGridProps = Project & {
    color?: string;
};

export default function ProjectGridCard({ 
    color,
    name,
    symbol,
    type,
    profitability,
    status 
}: ProjectGridProps) {
    const { company, loadingCompany } = useCompany();
    
    if (loadingCompany) return null;

    return (           
        <Card className="rounded-xl">
            <CardHeader>
                <div className="relative w-full h-44 rounded-lg bg-gray-100">
                    <div className="absolute top-2 left-2 px-4 py-2 rounded-md text-xs bg-blue-100/80 backdrop-blur-xl text-blue-600">
                        <p>{projectStatusMap[status]?.label}</p>
                    </div>

                    <div className="absolute top-2 right-2 px-4 py-2 rounded-md text-xs bg-neutral-800/80 backdrop-blur-xl text-white">
                        <p>#{symbol}</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                        <div>
                            <div className="w-10 h-10 rounded-full bg-gray-100"></div>
                        </div>
                        <div className="flex flex-col">
                            <p className="font-medium">{name}</p>
                            <div className="flex items-center gap-2 text-neutral-500">
                                <Building2 size={14} />
                                <p className="text-sm">{projectTypeMap[type]?.label}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                            <p className="text-neutral-500">Supply disponible:</p>
                            <p className="font-medium">{formatNumber(0)}</p>
                        </div>
                        <div className="flex items-center justify-between">
                            <p className="text-neutral-500">Precio token:</p>
                            <p className="font-medium">{formatCurrency(0)}</p>
                        </div>
                        <div className="flex items-center justify-between">
                            <p className="text-neutral-500">Rentabilidad:</p>
                            <p className="font-medium">{formatPercentage(profitability)}</p>
                        </div>
                    </div>
                    <Link to={`/company/${company?.portal}/login`}>
                        <Button
                            className="w-full"
                            focusColor={color}
                            style={{
                                background: `${color ?? 'var(--foreground)'}`
                            }}
                        >
                            Ver proyecto
                        </Button>
                    </Link>
                </div>
            </CardContent>
        </Card>
    )
}