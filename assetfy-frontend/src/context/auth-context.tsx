import { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "@/services/supabase.service";
import type { User } from "@supabase/supabase-js";
import type { Company } from "@/modules/market/types/company";

type Role = "company" | "investor";

type AuthContextType = {
    user: User | null;
    role: Role | null;
    company: Company | null;
    setRole: (role: Role) => void;
    loading: boolean;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [role, setRole] = useState<Role | null>(null);
    const [company, setCompany] = useState<Company | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchCompany = async (userId: string) => {
        const { data, error } = await supabase
            .from("companies")
            .select("*")
            .eq("id", userId)
            .single();

        if (!error) setCompany(data as Company);
    };

    const fetchCompanyIdByInvestor = async (userId: string) => {
        const { data, error } = await supabase
            .from("investors")
            .select("company_id")
            .eq("id", userId)
            .single();
    
        if (!error && data) {
            fetchCompany(data.company_id);
        }
    };

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            const currentUser = session?.user ?? null;
            const currentRole = (session?.user?.user_metadata?.role as Role) ?? null;

            setUser(currentUser);
            setRole(currentRole);

            if (currentUser && currentRole === "company") {
                fetchCompany(currentUser.id).finally(() => setLoading(false));
            } else {
                setLoading(false);
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            const currentUser = session?.user ?? null;
            const currentRole = (session?.user?.user_metadata?.role as Role) ?? null;

            setUser(currentUser);
            setRole(currentRole);

            if (currentUser && currentRole === "company") {
                fetchCompany(currentUser.id);
            } else if (currentUser && currentRole === "investor") {
                fetchCompanyIdByInvestor(currentUser.id);
            } else {
                setCompany(null);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    return (
        <AuthContext.Provider value={{ user, role, company, setRole, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within AuthProvider");
    return context;
}