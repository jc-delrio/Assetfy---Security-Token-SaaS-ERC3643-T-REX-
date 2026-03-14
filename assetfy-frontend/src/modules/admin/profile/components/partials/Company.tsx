import { TabsContent } from "@/components/ui/tabs";
import CompanyForm from "../../forms/company-form";
import WalletForm from "../../forms/wallet-form";
import FormCard from "@/components/ui/form-card";

export default function Company() {
    return (
        <TabsContent value="company" className="flex flex-col gap-4">
            <FormCard
                title="Perfil de empresa"
                description="Completa la información del perfil de tu empresa"
            >
                <CompanyForm />
            </FormCard>

            <FormCard
                title="Wallet de empresa"
                description="Accede a la wallet de la empresa y comprueba su seguridad"
            >
                <WalletForm />
            </FormCard>
        </TabsContent>
    )
}
