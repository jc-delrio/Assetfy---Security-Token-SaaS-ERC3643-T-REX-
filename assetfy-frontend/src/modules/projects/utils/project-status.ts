import type { VariantProps } from "class-variance-authority";
import type { badgeVariants } from "@/components/ui/badge";

type StatusConfig = {
    variant: VariantProps<typeof badgeVariants>["variant"];
    label: string;
};

export const projectStatusMap: Record<string, StatusConfig> = {
    draft:      { variant: "projectDraft",      label: "Borrador" },
    active:     { variant: "projectActive",     label: "Activo" },
    financing:  { variant: "projectFinancing",  label: "En financiación" },
    paused:     { variant: "projectPaused",     label: "Pausado" },
    completed:  { variant: "projectComplete",   label: "Completado" },
    cancelled:  { variant: "projectCancelled",  label: "Cancelado" },
};