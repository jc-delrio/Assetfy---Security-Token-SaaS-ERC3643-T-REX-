import CompanyAuthLayout from "@/components/layouts/company-auth-layout"
import { useCompany } from "../hooks/use-company";
import { LoginForm } from "../forms/login-form";

export default function LoginPage() {
    const { company, loadingCompany } = useCompany();
    
    if (loadingCompany) return null;

    return (
        <CompanyAuthLayout>
            <LoginForm color={company?.color} />
        </CompanyAuthLayout>
    )
}
