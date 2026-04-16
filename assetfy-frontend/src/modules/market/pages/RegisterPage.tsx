import CompanyAuthLayout from "@/components/layouts/company-auth-layout"
import { RegisterForm } from "../forms/register-form"
import { useCompany } from "../hooks/use-company";

export default function RegisterPage() {
    const { company, loadingCompany } = useCompany();

    if (loadingCompany) return null;

    return (
        <CompanyAuthLayout>
            <RegisterForm color={company?.color} />
        </CompanyAuthLayout>
    )
}
