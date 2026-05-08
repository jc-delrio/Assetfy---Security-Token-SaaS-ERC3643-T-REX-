import { createClient } from '@supabase/supabase-js'
import type { Financing } from "@/types/financing";
import type { User } from "@supabase/supabase-js";

const supabaseUrl = 'https://ywsdzpovjdnvbgysbmuq.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3c2R6cG92amRudmJneXNibXVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNTk1ODksImV4cCI6MjA4OTgzNTU4OX0.PPDRDDniKICCeJAha_bzZbmNhPzsOy9n_7cVBOALl0I'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
import type { Project } from "@/types/project";
import type { Company } from '@/types/company';
import type { Investor } from '@/types/investor';
import type { Portal } from '@/types/portal';

export const signUpUser = async (email: string, password: string, role: string) => {
    try {
        const { data, error } = await supabase.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    role: role,
                }
            }
        });
        return { data: data, error: error };
    } catch (error) {
        console.error("Error al registrar el usuario:", error);
        throw error;
    }
}

export const signInUser = async (email: string, password: string) => {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password,
        });
        return { data: data, error: error };
    } catch (error) {
        console.error("Error al iniciar sesión:", error);
        throw error;
    }
}

export const signOut = async () => {
    try {
        const { error } = await supabase.auth.signOut();
        return { error };
    } catch (error) {
        console.error("Error al cerrar sesión:", error);
        throw error;
    }
}

export const getUser = async (): Promise<User> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No hay usuario autenticado");
    return user;
}

export const onAuthStateChange = (callback: (user: User | null, event: string) => void) => {
    return supabase.auth.onAuthStateChange((event, session) => {
        callback(session?.user ?? null, event);
    });
};

export const getProjects = async (companyId: string): Promise<Project[]> => {
    const { data, error } = await supabase
        .from("assets")
        .select("*")
        .eq("company_id", companyId);

    if (error) throw new Error(error.message);

    return data as Project[];
};

export const signUpInvestor = async (email: string, password: string, role: string) => {
    try {
        const { data, error } = await supabase.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    role: role,
                }
            }
        });
        return { data: data, error: error };
    } catch (error) {
        console.error("Error al registrar el usuario:", error);
        throw error;
    }
}

export const getCompany = async (userId: string): Promise<Company> => {
    try {
        const { data, error } = await supabase
            .from("companies")
            .select("id, name, country, portal, color, logo, wallet")
            .eq("id", userId)
            .single();

        if (error) throw new Error(error.message);
        return data as Company;
    } catch (error) {
        console.error("Error al obtener la empresa:", error);
        throw error;
    }
}

export const getCompanyByPortal = async (portal: string): Promise<Company> => {
    try {
        const { data, error } = await supabase
            .from("companies")
            .select("id, name, country, portal, color, logo")
            .eq("portal", portal)
            .single();

        if (error) throw new Error(error.message);
        return data as Company;
    } catch (error) {
        console.error("Error al obtener la empresa por portal:", error);
        throw error;
    }
}

export const getInvestor = async (userId: string): Promise<Investor> => {
    try {
        const { data, error } = await supabase
            .from("investors")
            .select("*")
            .eq("id", userId)
            .single();

        if (error) throw new Error(error.message);
        return data as Investor;
    } catch (error) {
        console.error("Error al obtener el inversor:", error);
        throw error;
    }
}

export const getInvestors = async (): Promise<Investor[]> => {
    const user = await getUser();

    const { data, error } = await supabase
        .from("investors")
        .select("*")
        .eq("company_id", user.id)
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data as Investor[];
};

export const getFinancings = async (projectIds: string[]): Promise<Financing[]> => {
    const { data, error } = await supabase
        .from("financings")
        .select("*")
        .in("asset_id", projectIds)

    if (error) throw new Error(error.message);
    return data as Financing[];
};

export const updatePortal = async (portalData: Portal, logoFile?: File | null) => {
    const user = await getUser();

    let logoUrl = portalData.logo;

    if (logoFile) {
        const fileName = `${user.id}-logo`;
        const { error: storageError } = await supabase.storage
            .from("logo_companies")
            .upload(fileName, logoFile, { upsert: true });

        if (!storageError) {
            const { data: urlData } = supabase.storage
                .from("logo_companies")
                .getPublicUrl(fileName);
            logoUrl = urlData.publicUrl;
        }
    }

    const { data, error } = await supabase
        .from("companies")
        .update({
            portal: portalData.portal,
            color: portalData.color,
            logo: logoUrl,
        })
        .eq("id", user.id)
        .select()
        .single();

    if (error) throw new Error(error.message);
    return data;
};

export const checkPortalSlug = async (portal: string, companyId: string): Promise<boolean> => {
    const { data, error } = await supabase
        .from("companies")
        .select("id")
        .eq("portal", portal)
        .neq("id", companyId)
        .maybeSingle();

    if (error) throw new Error(error.message);
    return data === null;
};

export const getProjectsByCompanyId = async (companyId: string, statusFilter?: string[]): Promise<Project[]> => {
    let query = supabase
        .from("assets")
        .select("*")
        .eq("company_id", companyId);

    if (statusFilter && statusFilter.length > 0) {
        query = query.in("status", statusFilter);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);
    return data as Project[];
};

export const updateCompanyAccount = async (companyId: string, name: string) => {
    const { error } = await supabase
        .from("companies")
        .update({ name })
        .eq("id", companyId);

    if (error) throw new Error(error.message);
};

export const updateUserEmail = async (email: string) => {
    const { data, error } = await supabase.auth.updateUser({ email });
    if (error) throw new Error(error.message);
    return data;
};

export const updateUserPassword = async (password: string) => {
    const { data, error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error(error.message);
    return data;
};
