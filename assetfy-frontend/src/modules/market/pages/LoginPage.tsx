import CompanyAuthLayout from "@/components/layouts/company-auth-layout"
import { useUser } from "@/hooks/useUser";
import { LoginForm } from "../forms/login-form";

export default function LoginPage() {
    const { company, loading } = useUser();

    if (loading) return null;

    return (
        <CompanyAuthLayout>
            <LoginForm color={company?.color} />
        </CompanyAuthLayout>
    )
}
