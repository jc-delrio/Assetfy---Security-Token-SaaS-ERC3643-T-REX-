import CompanyAuthLayout from "@/components/layouts/company-auth-layout"
import { RegisterForm } from "../forms/register-form"
import { usePortalCompany } from "@/hooks/usePortalCompany";

export default function RegisterPage() {
    const { company } = usePortalCompany();

    return (
        <CompanyAuthLayout>
            <RegisterForm color={company?.color} company={company} />
        </CompanyAuthLayout>
    )
}
