// Contexto de Usuario
// Gestiona la sesión, el rol (empresa/inversor) y los datos del usuario autenticado
// y los expone al resto de la aplicación
import { createContext, useState, useEffect, useRef, useCallback } from "react";
import { getCompany, getInvestor, onAuthStateChange, supabase } from "@/services/supabase.service";
import type { User } from "@supabase/supabase-js";
import type { Company } from "@/types/company";
import type { Investor } from "@/types/investor";
import { useBrandColor } from "@/hooks/useBrandColor";

type Role = "company" | "investor";

export type UserContextType = {
    user: User | null;
    role: Role | null;
    company: Company | null;
    investor: Investor | null;
    loading: boolean;
    registering: boolean;
    setRegistering: (value: boolean) => void;
    refreshCompany: () => Promise<void>;
    refreshInvestor: () => Promise<void>;
};

export const UserContext = createContext<UserContextType | null>(null);

/**
 * @notice Proveedor que carga la sesión de Supabase y, según el rol, obtiene los datos
 * de la empresa o del inversor, exponiéndolos junto a funciones para refrescarlos.
 */
export function UserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [role, setRole] = useState<Role | null>(null);
    const [company, setCompany] = useState<Company | null>(null);
    const [investor, setInvestor] = useState<Investor | null>(null);
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState(false);

    const initialized = useRef(false);
    const lastUserProcessed = useRef<string | null | undefined>(undefined);

    // Aplica el color corporativo de la empresa a toda la plataforma
    useBrandColor(company?.color);

    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;

        const loadUserData = async (currentUser: User | null) => {
            const currentId = currentUser?.id || null;

            if (lastUserProcessed.current === currentId) {
                setLoading(false); // Ensure loading is false even if already processed
                return;
            }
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

            try {
                if (currentRole === "company") {
                    const companyData = await getCompany(currentUser.id);
                    setCompany(companyData);
                } else if (currentRole === "investor") {
                    const investorData = await getInvestor(currentUser.id);
                    setInvestor(investorData);
                    if (investorData?.company_id) {
                        const companyData = await getCompany(investorData.company_id);
                        setCompany(companyData);
                    }
                }
            } catch (error) {
                console.error("Error fetching user data:", error);
            } finally {
                setLoading(false);
            }
        };

        // Initial check
        const initSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            loadUserData(session?.user ?? null);
        };
        initSession();

        const { data: { subscription } } = onAuthStateChange((user) => {
            loadUserData(user);
        });

        return () => subscription.unsubscribe();
    }, []);

    // @notice Vuelve a cargar los datos de la empresa (usado tras editar el perfil/portal)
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

    // @notice Vuelve a cargar los datos del inversor (usado tras actualizar su cuenta)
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
        <UserContext.Provider value={{ user, role, company, investor, loading, registering, setRegistering, refreshCompany, refreshInvestor }}>
            {children}
        </UserContext.Provider>
    );
}