import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Account from "../components/partials/Account";
import Company from "../components/partials/Company";
import Portal from "../components/partials/Portal";
import LogoutForm from "../forms/logout-form";
import Identity from "../components/partials/Identity";
import { useAuth } from "@/context/auth-context";

export default function IndexPage() {

    const { role, company } = useAuth();

    const companyTabs = [
        { value: "account", label: "Cuenta" },
        { value: "company", label: "Empresa" },
        { value: "identity", label: "Identidad" },
        { value: "portal", label: "Portal" },
    ];

    const investorTabs = [
        { value: "account", label: "Cuenta" },
        { value: "identity", label: "Identidad" },
    ];

    const tabs = role === "company" ? companyTabs : investorTabs;

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-4 pb-6">
                <div className="w-full flex md:flex-row flex-col md:items-center items-start justify-between md:gap-0 gap-4">
                    <div className="flex flex-col">
                        <p className="font-medium">Mi cuenta</p>
                        <p className="text-sm text-neutral-500">Accede a tu información y preferencias de cuenta</p>
                    </div>

                    <LogoutForm />
                </div>

                <Tabs defaultValue="account" color={company?.color}>
                    <TabsList variant="line" className="mb-2">
                        {tabs.map((tab) => (
                            <TabsTrigger key={tab.value} value={tab.value}>
                                {tab.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    <Account />

                    <Company />

                    <Portal />

                    <Identity />
                </Tabs>
            </div>
        </DashboardLayout>
    )
}
