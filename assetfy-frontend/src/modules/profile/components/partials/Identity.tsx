import { TabsContent } from "@/components/ui/tabs";
import IdentityForm from "../../forms/identity-form";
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
        </TabsContent>
    )
}
