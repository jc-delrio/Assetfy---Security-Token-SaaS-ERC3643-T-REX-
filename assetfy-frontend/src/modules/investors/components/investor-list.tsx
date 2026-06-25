import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import InvestorListCard from "./investor-list-card";
import { Loader2, Users2 } from "lucide-react"
import type { Investor } from "../../../types/investor";
import type { InvestorStats } from "@/services/contracts-sto.service";
import { useState } from "react";
import PageNavTools from "@/components/navigation/page-nav-tools";
import { useUser } from "@/hooks/useUser";
import { Input } from "@/components/ui/input";

type InvestorlistProps = {
    investors: Investor[];
    investorStats: InvestorStats;
    loading: boolean;
};

export default function InvestorList({ investors, investorStats, loading }: InvestorlistProps) {
    const { company } = useUser();

    const [statusFilter, setStatusFilter] = useState("all");
    const [search, setSearch] = useState("");

    const statusOptions = [
        { value: "all", label: "Todos" },
        { value: "active", label: "Activos" },
        { value: "pending", label: "Pendiente" },
    ];

    const filteredInvestors = investors.filter((i) => {
        const matchesStatus =
            !statusFilter || statusFilter === "all" || i.status === statusFilter;

        const matchesSearch =
            `${i.first_name} ${i.last_name}`
                .toLowerCase()
                .includes(search.toLowerCase());

        return matchesStatus && matchesSearch;
    });

    return (
        <div className="flex flex-col gap-4">
            <PageNavTools
                title="Inversores"
                description="Visualiza el listado de inversores y accede a su información"
            >
                <Input
                    placeholder="Buscar inversor..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    focusColor={company?.color}
                    className="bg-background"
                />

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="md:col-span-3 col-span-12 w-full">
                        <span className="text-muted-foreground">Estado:</span>
                        <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            {statusOptions
                                .map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))
                            }
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </PageNavTools>

            {loading ? (
                <div className="flex justify-center py-16">
                    <Loader2 className="animate-spin text-muted-foreground" />
                </div>
            ) : filteredInvestors.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-2">
                    <Users2 size={32} />
                    <p className="text-sm">Aún no hay inversores</p>
                </div>
            ) : (
                filteredInvestors.map((investor) => (
                    <InvestorListCard
                        key={investor.id}
                        {...investor}
                        totalInvested={investorStats[investor.id]?.totalInvested ?? 0}
                        investmentCount={investorStats[investor.id]?.investmentCount ?? 0}
                    />
                ))
            )}
        </div>
    )
}
