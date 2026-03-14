import { TabsContent } from "@/components/ui/tabs";
import PortalForm from "../../forms/portal-form";
import { Monitor } from "lucide-react";
import FormCard from "@/components/ui/form-card";

export default function Portal() {
    return (
        <TabsContent value="portal">
            <FormCard
                title="Portal"
                description="Completa la información para tu portal público"
                headerChildren={
                    <div className="flex items-center gap-2 mt-2 text-primary cursor-pointer">
                        <Monitor size={16} />
                        <p className="text-sm">Ver previsualización</p>
                    </div>
                }
            >
                <PortalForm />
            </FormCard>
        </TabsContent>
    )
}
