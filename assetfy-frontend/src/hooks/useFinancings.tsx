import { useContext } from "react";
import { FinancingContext } from "@/context/financing-context";
import type { FinancingContextType } from "@/context/financing-context";

export function useFinancings(): FinancingContextType {
    const context = useContext(FinancingContext);
    if (!context) throw new Error("useFinancings must be used within FinancingProvider");
    return context;
}