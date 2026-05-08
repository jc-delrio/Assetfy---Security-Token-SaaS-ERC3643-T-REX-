import { useState, useEffect } from "react"
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Loader2, Trash2 } from "lucide-react";

import { useUser } from "@/hooks/useUser";
import { updatePortal, checkPortalSlug } from "@/services/supabase.service";
import type { Portal } from "@/types/portal";
import slugify from "slugify";

type FormErrors = {
    portal?: string;
    color?: string;
};

export default function PortalForm() {
    const { company, refreshCompany } = useUser();

    const [portalData, setPortalData] = useState<Portal>({
        portal: "",
        color: "",
        logo: "",
    });
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [errors, setErrors] = useState<FormErrors>({});
    const [loading, setLoading] = useState(false);
    const [portalRaw, setPortalRaw] = useState("");

    useEffect(() => {
        if (!company) return;
        setPortalRaw(company.portal ?? "");
        setPortalData({
            portal: company.portal ?? "",
            color: company.color ?? "",
            logo: company.logo ?? ""
        });
    }, [company]);

    const handlePortalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value;
        setPortalRaw(raw);
        const slugified = slugify(raw, { lower: true, strict: true });
        setPortalData({ ...portalData, portal: slugified });
        setErrors({ ...errors, portal: undefined });
    };

    const handleRemoveLogo = () => {
        setPortalData({ ...portalData, logo: "" });
        setLogoFile(null);
    };

    const validate = (): boolean => {
        const newErrors: FormErrors = {};

        if (!portalData.portal.trim()) {
            newErrors.portal = "El nombre del portal es obligatorio";
        } else if (portalData.portal.length < 3) {
            newErrors.portal = "El nombre del portal debe tener al menos 3 caracteres";
        }

        if (!portalData.color) {
            newErrors.color = "El color principal es obligatorio";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleUpdatePortal = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);

        try {
            const isUnique = await checkPortalSlug(portalData.portal, company?.id ?? "");
            if (!isUnique) {
                setErrors({ ...errors, portal: "Este portal ya está en uso, elige otro nombre." });
                setLoading(false);
                return;
            }

            await updatePortal(portalData, logoFile);
            await refreshCompany();
            toast.success("Portal actualizado con éxito");
        } catch (error) {
            toast.error("Error al actualizar el portal");
        } finally {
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
                        value={portalRaw}
                        onChange={handlePortalChange}
                    />
                    {errors.portal && <FieldError>{errors.portal}</FieldError>}
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="mainColor">Color principal</FieldLabel>
                    <Input
                        id="mainColor"
                        type="color"
                        focusColor={company?.color}
                        value={portalData.color}
                        onChange={(e) => {
                            setPortalData({ ...portalData, color: e.target.value });
                            setErrors({ ...errors, color: undefined });
                        }}
                    />
                    {errors.color && <FieldError>{errors.color}</FieldError>}
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="logo">Logo</FieldLabel>
                    <div className="flex items-center gap-2">
                        {portalData.logo ? (
                            <>
                                <div className="flex-1 h-11 flex items-center px-2.5 rounded-lg border border-input bg-muted text-sm text-muted-foreground truncate">
                                    <p className="truncate">{portalData.logo.split("/").pop()}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleRemoveLogo}
                                    className="flex items-center justify-center w-8 h-8 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors shrink-0"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </>
                        ) : (
                            <Input
                                id="logo"
                                type="file"
                                className="bg-background pt-2"
                                focusColor={company?.color}
                                onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
                            />
                        )}
                    </div>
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