import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Account from "../components/partials/Account";
import Company from "../components/partials/Company";
import Portal from "../components/partials/Portal";
import LogoutForm from "../forms/logout-form";

export default function IndexPage() {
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

                <Tabs defaultValue="account">
                    <TabsList variant="line" className="mb-2">
                        <TabsTrigger value="account">Cuenta</TabsTrigger>
                        <TabsTrigger value="company">Empresa</TabsTrigger>
                        <TabsTrigger value="portal">Portal</TabsTrigger>
                    </TabsList>

                    <Account />

                    <Company />

                    <Portal />
                </Tabs>
            </div>
        </DashboardLayout>
    )
}
