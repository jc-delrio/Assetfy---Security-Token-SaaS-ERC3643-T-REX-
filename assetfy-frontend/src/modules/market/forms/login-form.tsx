import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldError,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { signInUser } from "@/services/supabase.service"
import { useNavigate } from "react-router-dom"
import { Loader2 } from "lucide-react"

type LoginFormProps = React.ComponentProps<"form"> & {
    color?: string;
    portal?: string;
};

export function LoginForm({
    className,
    color,
    portal,
    ...props
}: LoginFormProps) {
    const navigate = useNavigate();
    const [authData, setAuthData] = useState({ email: "", password: "" })
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

    const validate = (): boolean => {
        const newErrors: { email?: string; password?: string } = {};

        if (!authData.email.trim()) {
            newErrors.email = "El email es obligatorio";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authData.email)) {
            newErrors.email = "El email no es válido";
        }

        if (!authData.password) {
            newErrors.password = "La contraseña es obligatoria";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (!validate()) return;

        setLoading(true);
        const { data, error } = await signInUser(authData.email, authData.password);
        if (error) {
            setLoading(false);
            return setError("Credenciales incorrectas");
        }
        if (data.user) navigate("/portfolio");
    };

    return (
        <form className={cn("flex flex-col gap-6", className)} {...props} onSubmit={handleLogin}>
            <FieldGroup>
                <div className="flex flex-col gap-1">
                    <h1 className="text-lg font-medium">Iniciar sesión</h1>
                    <p className="text-sm text-balance text-muted-foreground">¡Bienvenido de nuevo! Por favor inicia sesión para continuar</p>
                </div>

                <Field>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input
                        id="email"
                        type="email"
                        placeholder="Ej: nombre@email.com"
                        className="bg-background"
                        focusColor={color}
                        value={authData.email}
                        onChange={(e) => setAuthData({ ...authData, email: e.target.value })}
                    />
                    {errors.email && <FieldError>{errors.email}</FieldError>}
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
                    {errors.password && <FieldError>{errors.password}</FieldError>}
                </Field>

                {error && (
                    <p className="text-xs text-center text-red-600">{error}</p>
                )}

                <Field>
                    <Button type="submit" disabled={loading} focusColor={color}
                        style={{
                            background: `${color ?? 'var(--foreground)'}`
                        }}
                    >
                        {loading ? <Loader2 className="animate-spin" /> : "Acceder"}
                    </Button>
                </Field>

                <FieldDescription className="px-6 text-center">
                    ¿Aún no tienes una cuenta? <a href={`/company/${portal}/register`}
                        style={{
                            color: `${color ?? 'var(--foreground)'}`
                        }}
                    >Regístrate</a>
                </FieldDescription>
            </FieldGroup>
        </form>
    )
}
