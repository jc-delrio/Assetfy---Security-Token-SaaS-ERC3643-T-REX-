import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import DistributionInvestorList from "../components/distribution-investor-list";
import StatCard from "@/components/ui/stat-card";

export default function DistributionPage() {
    return (
        <DashboardLayout>
            <div className="flex flex-col gap-4 pb-6">
                <div className="w-full flex md:flex-row flex-col md:items-center items-start justify-between md:gap-0 gap-4">
                    <div className="flex items-center gap-3">
                        <NavLink to="/projects">
                            <Button variant={"outline"} size={"icon-xl"}>
                                <ArrowLeft />
                            </Button>
                        </NavLink>

                        <div className="flex flex-col">
                            <p className="font-medium">Título del proyecto</p>
                            <p className="text-sm text-neutral-500">Nuevo reparto de beneficios para el token #DOC1</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button>
                            Realizar reparto
                        </Button>
                    </div>
                </div>

                <div className="w-full grid md:grid-cols-3 grid-cols-1 gap-2 transition-all">
                    <Card>
                        <CardHeader className="gap-2">
                            <CardDescription>Cantidad a repartir</CardDescription>
                            <div className="flex items-center gap-2">
                                <Field>
                                    <Input
                                        id="amount"
                                        type="number"
                                        placeholder="0,00"
                                        className="bg-background"
                                    />
                                </Field>

                                <Select>
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="EUR" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="1">EUR</SelectItem>
                                            <SelectItem value="2">USD</SelectItem>
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardHeader>
                    </Card>
                    <StatCard 
                        title="Cantidad por token"
                        value="0,00 €"
                    />
                    <StatCard 
                        title="Total inversores"
                        value="5"
                    />
                </div>

                <DistributionInvestorList />
            </div>
        </DashboardLayout>
    )
}
