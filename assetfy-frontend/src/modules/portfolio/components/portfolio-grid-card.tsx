import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Building2 } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency, formatNumber, formatPercentage } from "@/utils/format-number";
import { projectStatusMap } from "../../projects/utils/project-status";
import { projectTypeMap } from "../../projects/utils/project-type";
import type { Project } from "@/types/project";
import type { Financing } from "@/types/financing";

type PortfolioGridProps = Project & {
    color?: string;
    portal?: string;
    financing?: Financing;
};

export default function ProjectGridCard({
    color,
    portal,
    name,
    symbol,
    type,
    profitability,
    status,
    cover_image,
    financing,
}: PortfolioGridProps) {
    return (
        <Card className="rounded-xl">
            <CardHeader>
                <div className="relative w-full h-44 rounded-lg bg-gray-100 overflow-hidden">
                    {cover_image && (
                        <img
                            src={cover_image}
                            alt={name}
                            className="w-full h-full object-cover"
                        />
                    )}

                    <div className="absolute top-2 left-2 px-4 py-2 rounded-md text-xs bg-blue-100/70 backdrop-blur-lg text-blue-600">
                        <p>{projectStatusMap[status]?.label}</p>
                    </div>

                    <div className="absolute top-2 right-2 px-4 py-2 rounded-md text-xs bg-neutral-800/40 backdrop-blur-lg text-white">
                        <p>#{symbol}</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col">
                        <p className="font-medium">{name}</p>
                        <div className="flex items-center gap-2 text-neutral-500">
                            <Building2 size={14} />
                            <p className="text-sm">{projectTypeMap[type]?.label}</p>
                        </div>
                    </div>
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
                            <p className="font-medium">{formatPercentage(profitability)}</p>
                        </div>
                    </div>
                    {portal && (
                        <Link to={`/company/${portal}/login`}>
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
                    )}
                </div>
            </CardContent>
        </Card>
    )
}