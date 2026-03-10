import AuthLayout from "../../../../components/layouts/auth-layout"
import { LoginForm } from "../forms/login-form"

export default function SignupPage() {
    return (
        <AuthLayout>
            <LoginForm />
        </AuthLayout>
    )
}
