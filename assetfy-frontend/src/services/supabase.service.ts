import { createClient } from '@supabase/supabase-js'
import type { Financing } from "@/modules/projects/types/financing";

const supabaseUrl = 'https://ywsdzpovjdnvbgysbmuq.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3c2R6cG92amRudmJneXNibXVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNTk1ODksImV4cCI6MjA4OTgzNTU4OX0.PPDRDDniKICCeJAha_bzZbmNhPzsOy9n_7cVBOALl0I'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
import type { Project } from "@/modules/projects/types/project";
import type { Company } from '@/modules/market/types/company';
import type { Investor } from '@/modules/investors/types/investor';
import type { Portal } from '@/modules/profile/types/portal';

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

export const getTokenAddress = async (id: string): Promise<string> => {
    const { data, error } = await supabase
        .from("assets")
        .select("address")
        .eq("id", id)
        .single();

    if (error) throw new Error(error.message);
    return data.address;
}

export const getProjects = async (): Promise<Project[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No hay usuario autenticado");
    let companyId = user.id;

    if (user.user_metadata.role === "investor") {

        const { data, error } = await supabase
            .from("investors")
            .select("company_id")
            .eq("id", user.id)
            .single();

        if (error) throw new Error(error.message);
        companyId = data.company_id;
    }

    const { data, error } = await supabase
        .from("assets")
        .select(`
            *,
            financing (
                amount,
                available_supply
            )
        `)
        .eq("company_id", companyId);

    if (error) throw new Error(error.message);

    return data.map((asset) => ({
        ...asset,
        amount_to_collect: asset.financing?.reduce((acc: number, f: any) => acc + f.amount, 0) ?? 0,
        available_supply: asset.financing?.reduce((acc: number, f: any) => acc + f.available_supply, 0) ?? 0,
    })) as Project[];
};

export const getProjectsByCompanyId = async (companyId: string): Promise<Project[]> => {
    const { data, error } = await supabase
        .from("assets")
        .select("*")
        .eq("company_id", companyId)
        .in("status", ["financing", "active", "ended"]);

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

export const getCompany = async (portal: string): Promise<Company> => {
    try {
        const { data, error } = await supabase
            .from("companies")
            .select("id, name, country, portal, color, logo")
            .eq("portal", portal)
            .single();

        if (error) throw new Error(error.message);
        return data as Company;
    } catch (error) {
        console.error("Error al obtener la empresa:", error);
        throw error;
    }
}
export const getFinancing = async (id: string): Promise<Financing> => {
    const { data, error } = await supabase
        .from("financing")
        .select("*")
        .eq("asset_id", id)
        .single();

    if (error) throw new Error(error.message);
    return data as Financing;
};

export const getInvestors = async (): Promise<Investor[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No hay usuario autenticado");

    const { data, error } = await supabase
        .from("investors")
        .select("*")
        .eq("company_id", user.id)
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data as Investor[];
};

export const updatePortal = async (portalData: Portal, logoFile?: File | null) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No hay usuario autenticado");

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
