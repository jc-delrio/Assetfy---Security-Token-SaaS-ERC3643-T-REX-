import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { signInUser } from "@/services/supabase.service"
import { useNavigate } from "react-router-dom"
import { Loader2 } from "lucide-react"
import { useCompany } from "../hooks/use-company"

type LoginFormProps = React.ComponentProps<"form"> & {
    color?: string;
};

export function LoginForm({
    className,
    color,
    ...props
}: LoginFormProps) {
    const navigate = useNavigate();
    const [authData, setAuthData] = useState({ email: "", password: "" })
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const { company, loadingCompany } = useCompany();

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        setError("");
        e.preventDefault();
        setLoading(true);
        const { data, error } = await signInUser(authData.email, authData.password);
        if (error) {
            setLoading(false);
            return setError("Credenciales incorrectas");
        }
        if (data.user) navigate("/projects");
    };

    if (loadingCompany) return null;

    return (
        <form className={cn("flex flex-col gap-6", className)} {...props} onSubmit={handleLogin}>
            <FieldGroup>
                <div className="flex flex-col gap-1">
                    <h1 className="text-lg font-medium">Iniciar sesión</h1>
                    <p className="text-sm text-balance text-muted-foreground">¡Bienvenido de nuevo! Por favor inicia sesión para continuar</p>
                </div>

                <Field>
                    <FieldLabel htmlFor="name">Email</FieldLabel>
                    <Input
                        id="email"
                        type="email"
                        placeholder="Ej: empresa@email.com"
                        className="bg-background"
                        focusColor={color}
                        value={authData.email}
                        onChange={(e) => setAuthData({ ...authData, email: e.target.value })}
                    />
                </Field>

                <Field>
                    <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                    <Input
                        id="password"
                        type="password"
                        className="bg-background"
                        focusColor={color}
                        value={authData.password}
                        onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
                    />
                </Field>

                {error && (
                    <p className="text-xs text-center text-red-600">{error}</p>
                )}

                <Field>
                    <Button type="submit" focusColor={color}
                        style={{
                            background: `${color ?? 'var(--foreground)'}`
                        }}
                    >
                        {loading ? <Loader2 className="animate-spin" /> : "Acceder" }
                    </Button>
                </Field>

                <FieldDescription className="px-6 text-center">
                    ¿Aún no tienes una cuenta? <a href={`/company/${company?.portal}/register`}
                        style={{
                            color: `${color ?? 'var(--foreground)'}`
                        }}
                    >Regístrate</a>
                </FieldDescription>
            </FieldGroup>
        </form>
    )
}
