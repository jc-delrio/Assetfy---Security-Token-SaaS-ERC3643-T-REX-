import { useState, useEffect } from "react";
import { useParams, Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import CompanyAuthLayout from "@/components/layouts/company-auth-layout"
import { RegisterForm } from "../forms/register-form"
import { getCompanyByPortal } from "@/services/supabase.service";
import type { Company } from "@/types/company";

export default function RegisterPage() {
    const { portal } = useParams<{ portal: string }>();
    const [company, setCompany] = useState<Company | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!portal) return;
        getCompanyByPortal(portal)
            .then(setCompany)
            .catch(() => setError(true))
            .finally(() => setLoading(false));
    }, [portal]);

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error || !company) {
        return <Navigate to="/not-found" replace />;
    }

    return (
        <CompanyAuthLayout company={company}>
            <RegisterForm color={company?.color} company={company} />
        </CompanyAuthLayout>
    )
}
