import { Building2, FileText } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type TypeConfig = {
    icon: LucideIcon;
    label: string;
};

export const projectTypeMap: Record<string, TypeConfig> = {
    document:  { icon: FileText, label: "Documento" },
    realState: { icon: Building2, label: "Inmobiliario" },
};