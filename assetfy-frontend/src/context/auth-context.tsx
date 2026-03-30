// src/context/auth-context.tsx
import { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "@/services/supabase.service";
import type { User } from "@supabase/supabase-js";

type Role = "company" | "investor";

type AuthContextType = {
    user: User | null;
    role: Role | null;
    setRole: (role: Role) => void;
    loading: boolean;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [role, setRole] = useState<Role | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
            setRole((session?.user?.user_metadata?.role as Role) ?? null);
            setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            setRole((session?.user?.user_metadata?.role as Role) ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    return (
        <AuthContext.Provider value={{ user, role, setRole, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within AuthProvider");
    return context;
}