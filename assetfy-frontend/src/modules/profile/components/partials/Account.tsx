import { TabsContent } from "@/components/ui/tabs";
import AccountForm from "../../forms/account-form";
import DeleteAccountForm from "../../forms/delete-accout-form";
import WalletForm from "../../forms/wallet-form";
import FormCard from "@/components/ui/form-card";

export default function Account() {
    return (
        <TabsContent value="account" className="flex flex-col gap-4">
            <FormCard
                title="Cuenta"
                description="Completa la información personal para acceder a tu cuenta"
            >
                <AccountForm />
            </FormCard>
            <FormCard
                title="Wallet"
                description="Accede a la wallet asociada a tu cuenta y comprueba tus tokens"
            >
                <WalletForm />
            </FormCard>
            <FormCard
                title="Eliminar cuenta"
                description="¡Cuidado! Elimina tu cuenta y todos los datos relacionados"
            >
                <DeleteAccountForm />
            </FormCard>
        </TabsContent>
    )
}
