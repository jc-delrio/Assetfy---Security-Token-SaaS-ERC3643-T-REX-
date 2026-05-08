import { useContext } from "react";
import { UserContext } from "@/context/user-context";
import type { UserContextType } from "@/context/user-context";

export function useUser(): UserContextType {
    const context = useContext(UserContext);
    if (!context) throw new Error("useUser must be used within UserProvider");
    return context;
}