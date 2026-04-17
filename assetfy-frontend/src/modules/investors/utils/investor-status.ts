import type { VariantProps } from "class-variance-authority";
import type { badgeVariants } from "@/components/ui/badge";

type StatusConfig = {
    variant: VariantProps<typeof badgeVariants>["variant"];
    label: string;
};

export const investorStatusMap: Record<string, StatusConfig> = {
    active: { variant: "investorActive", label: "Activo" },
    pending: { variant: "investorPending", label: "Pendiente" },
};