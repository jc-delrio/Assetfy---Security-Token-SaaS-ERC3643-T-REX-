import { TabsContent } from "@/components/ui/tabs";
import PortalForm from "../../forms/portal-form";
import { Monitor } from "lucide-react";
import FormCard from "@/components/ui/form-card";
import { useAuth } from "@/context/auth-context";
import { Link } from "react-router-dom";

export default function Portal() {

    const { company } = useAuth();

    return (
        <TabsContent value="portal">
            <FormCard
                title="Portal"
                description="Completa la información para tu portal público"
                headerChildren={
                    <Link
                        to={company?.portal ? `/company/${company.portal}` : "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-2 mt-2 ${
                            !company?.portal ? "pointer-events-none opacity-50" : ""
                        }`}
                        style={{
                            color: company?.color ?? "hsl(var(--primary))",
                        }}
                    >
                        <Monitor size={16} />
                        <p className="text-sm">Ver previsualización</p>
                    </Link>
                }
            >
                <PortalForm />
            </FormCard>
        </TabsContent>
    )
}
