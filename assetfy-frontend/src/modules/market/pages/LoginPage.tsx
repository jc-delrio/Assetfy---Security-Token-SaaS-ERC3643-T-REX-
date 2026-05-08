import CompanyAuthLayout from "@/components/layouts/company-auth-layout"
import { usePortalCompany } from "@/hooks/usePortalCompany";
import { LoginForm } from "../forms/login-form";

export default function LoginPage() {
    const { company } = usePortalCompany();

    return (
        <CompanyAuthLayout>
            <LoginForm color={company?.color} portal={company?.portal} />
        </CompanyAuthLayout>
    )
}
