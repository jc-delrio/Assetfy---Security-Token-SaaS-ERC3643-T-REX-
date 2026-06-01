import { useContext } from "react";
import { InvestmentContext } from "@/context/investment-context";
import type { InvestmentContextType } from "@/context/investment-context";

export function useInvestments(): InvestmentContextType {
    const context = useContext(InvestmentContext);
    if (!context) throw new Error("useInvestments must be used within InvestmentProvider");
    return context;
}