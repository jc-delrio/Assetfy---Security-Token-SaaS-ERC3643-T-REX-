import CompanyAuthLayout from "@/components/layouts/company-auth-layout"
import { RegisterForm } from "../forms/register-form"
import { useUser } from "@/hooks/useUser";

export default function RegisterPage() {
    const { company, loading } = useUser();

    if (loading) return null;

    return (
        <CompanyAuthLayout>
            <RegisterForm color={company?.color} />
        </CompanyAuthLayout>
    )
}
