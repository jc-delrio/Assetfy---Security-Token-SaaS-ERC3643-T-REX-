import { createContext, useState, useEffect, useRef, useCallback } from "react";
import { getCompany, getInvestor, onAuthStateChange } from "@/services/supabase.service";
import type { User } from "@supabase/supabase-js";
import type { Company } from "@/types/company";
import type { Investor } from "@/types/investor";

type Role = "company" | "investor";

export type UserContextType = {
    user: User | null;
    role: Role | null;
    company: Company | null;
    investor: Investor | null;
    loading: boolean;
    refreshCompany: () => Promise<void>;
    refreshInvestor: () => Promise<void>;
};

export const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [role, setRole] = useState<Role | null>(null);
    const [company, setCompany] = useState<Company | null>(null);
    const [investor, setInvestor] = useState<Investor | null>(null);
    const [loading, setLoading] = useState(true);

    const initialized = useRef(false);
    const lastUserProcessed = useRef<string | null | undefined>(undefined);

    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;

        const loadUserData = async (currentUser: User | null) => {
            const currentId = currentUser?.id || null;

            if (lastUserProcessed.current === currentId) return;
            lastUserProcessed.current = currentId;
            // Si no hay usuario, limpiamos
            if (!currentUser) {
                setUser(null);
                setRole(null);
                setCompany(null);
                setInvestor(null);
                setLoading(false);
                return;
            }
            // Si hay usuario, cargamos datos
            setUser(currentUser);
            const currentRole = currentUser.user_metadata.role as Role;
            setRole(currentRole);
            console.log("Current user:", currentUser.id);
            console.log("Role:", currentRole);

            try {
                if (currentRole === "company") {
                    const companyData = await getCompany(currentUser.id);
                    setCompany(companyData);
                    console.log("Company data:", companyData);
                } else if (currentRole === "investor") {
                    const investorData = await getInvestor(currentUser.id);
                    setInvestor(investorData);
                    console.log("Investor data:", investorData);
                    if (investorData?.company_id) {
                        const companyData = await getCompany(investorData.company_id);
                        setCompany(companyData);
                        console.log("Company data:", companyData);
                    }
                }
            } catch (error) {
                console.error("Error fetching user data:", error);
            } finally {
                setLoading(false);
            }
        };

        const { data: { subscription } } = onAuthStateChange((user, event) => {
            if (event === "SIGNED_OUT") {
                setUser(null);
                setRole(null);
                setCompany(null);
                setInvestor(null);
                setLoading(true);
                lastUserProcessed.current = null;
                return;
            }
            loadUserData(user);
        });

        return () => subscription.unsubscribe();
    }, []);

    const refreshCompany = useCallback(async () => {
        if (!user) return;
        try {
            const companyId = role === "investor" ? investor?.company_id : user.id;
            if (!companyId) return;
            const companyData = await getCompany(companyId);
            setCompany(companyData);
        } catch (error) {
            console.error("Error refreshing company data:", error);
        }
    }, [user, role, investor]);

    const refreshInvestor = useCallback(async () => {
        if (!user || role !== "investor") return;
        try {
            const investorData = await getInvestor(user.id);
            setInvestor(investorData);
        } catch (error) {
            console.error("Error refreshing investor data:", error);
        }
    }, [user, role]);

    return (
        <UserContext.Provider value={{ user, role, company, investor, loading, refreshCompany, refreshInvestor }}>
            {children}
        </UserContext.Provider>
    );
}