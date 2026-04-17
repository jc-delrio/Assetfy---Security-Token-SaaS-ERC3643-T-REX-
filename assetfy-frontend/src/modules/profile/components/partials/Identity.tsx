import { TabsContent } from "@/components/ui/tabs";
import IdentityForm from "../../forms/identity-form";
import WalletForm from "../../forms/wallet-form";
import FormCard from "@/components/ui/form-card";

export default function Identity() {
    return (
        <TabsContent value="identity" className="flex flex-col gap-4">
            <FormCard
                title="Información KYC"
                description="Revisa la información asociada a tu identidad"
            >
                <IdentityForm />
            </FormCard>

            <FormCard
                title="Wallet"
                description="Accede a la wallet asociada a tu cuenta y comprueba tus tokens"
            >
                <WalletForm />
            </FormCard>
        </TabsContent>
    )
}
