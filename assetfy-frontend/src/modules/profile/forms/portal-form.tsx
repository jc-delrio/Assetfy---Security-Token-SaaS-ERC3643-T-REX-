import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";
import { Loader2 } from "lucide-react";
import { useState, useEffect } from "react"
import { toast } from "sonner";
import { updatePortal } from "@/services/supabase.service";
import type { Portal } from "../types/portal";

export default function PortalForm() {
    const { company } = useAuth();

    const [portalData, setPortalData] = useState<Portal>({
        portal: "",
        color: "",
    });
    
    useEffect(() => {
        if (!company) return;
        setPortalData({
            portal: company.portal ?? "",
            color: company.color ?? "",
        });
    }, [company]);

    const [loading, setLoading] = useState(false);

    const handleUpdatePortal = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
    
        try {
            await updatePortal(portalData);
            toast.success("Portal actualizado con éxito");
        } catch (error) {
            toast.error("Error al actualizar el portal");
        } finally {
            window.location.reload
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleUpdatePortal}>
            <FieldGroup className="grid grid-cols-12 gap-4">
                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="portalName">Nombre del portal</FieldLabel>
                    <Input
                        id="portalName"
                        type="text"
                        placeholder="mi-empresa"
                        className="bg-background"
                        focusColor={company?.color}
                        value={portalData.portal}
                        onChange={(e) => setPortalData({ ...portalData, portal: e.target.value })}
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="mainColor">Color principal</FieldLabel>
                    <Input
                        id="mainColor"
                        type="color"
                        placeholder="#000000"
                        className="w-8 h-8"
                        focusColor={company?.color}
                        value={portalData.color}
                        onChange={(e) => setPortalData({ ...portalData, color: e.target.value })}
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="logo">Logo</FieldLabel>
                    <Input
                        id="logo"
                        type="file"
                        className="bg-background"
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="col-span-12">
                    <div className="flex justify-end">
                        <Button type="submit" focusColor={company?.color}>
                            {loading ? (
                                <>
                                    <Loader2 className="animate-spin" />
                                    <span>Guardando</span>
                                </>
                            ) : (
                                "Guardar"
                            )}
                        </Button>
                    </div>
                </Field>
            </FieldGroup>
        </form>
    )
}
