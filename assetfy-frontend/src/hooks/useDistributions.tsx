import { useContext } from "react";
import { DistributionContext } from "@/context/distribution-context";
import type { DistributionContextType } from "@/context/distribution-context";

export function useDistributions(): DistributionContextType {
    const context = useContext(DistributionContext);
    if (!context) throw new Error("useDistributions must be used within DistributionProvider");
    return context;
}
