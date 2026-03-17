import { TabsContent } from "@/components/ui/tabs";
import IdentityForm from "../../forms/identity-form";
import WalletForm from "../../forms/wallet-form";
import FormCard from "@/components/ui/form-card";
import { SquareArrowOutUpRight } from "lucide-react";

export default function Identity() {
    return (
        <TabsContent value="identity" className="flex flex-col gap-4">
            <FormCard
                title="Información KYC"
                description="Revisa la información asociada a tu identidad"
                headerChildren={
                    <div className="flex items-center gap-2 mt-2 text-primary cursor-pointer">
                        <SquareArrowOutUpRight size={16} />
                        <p className="text-sm">Actualizar información</p>
                    </div>
                }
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
