import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import InvestorListCard from "./investor-list-card";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group"
import { Loader2, Search, Users2 } from "lucide-react"
import type { Investor } from "../types/investor";
import { useState } from "react";

type InvestorlistProps = {
    investors: Investor[];
    loading: boolean;
};

export default function InvestorList({ investors, loading }: InvestorlistProps) {
    const [statusFilter, setStatusFilter] = useState("all");
    const [search, setSearch] = useState("");

    const statusOptions = [
        { value: "all", label: "Todos" },
        { value: "active", label: "Activos"},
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
        <div className="flex flex-col justify-between gap-4">
            <div className="grid grid-cols-12 gap-4">
                <div className="md:col-span-6 col-span-12 flex flex-col">
                    <p className="font-medium">Inversores</p>
                    <p className="text-sm text-neutral-500">Visualiza el listado de inversores y accede a su información</p>
                </div>

                <div className="md:col-span-6 col-span-12 grid grid-cols-12 gap-2">
                    <div className="col-span-3"></div>

                    <InputGroup className="md:col-span-6 col-span-12">
                        <InputGroupInput 
                            placeholder="Buscar inversor..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <InputGroupAddon>
                            <Search />
                        </InputGroupAddon>
                    </InputGroup>

                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="md:col-span-3 col-span-12 w-full">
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
                </div>
            </div>
            <div className="flex flex-col gap-2">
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
                        />
                    ))
                )}
            </div>
        </div>
    )
}
