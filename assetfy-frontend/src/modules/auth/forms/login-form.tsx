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
import { supabase } from "@/services/supabase"
import { useNavigate } from "react-router-dom"

export function LoginForm({
    className,
    ...props
}: React.ComponentProps<"form">) {
    const navigate = useNavigate();
    const [authData, setAuthData] = useState({ email: "", password: "" })

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const { data: authResponse, error: authError } = await supabase.auth.signInWithPassword({
            email: authData.email,
            password: authData.password,
        });

        if (authResponse.user) {
            navigate("/projects");
        }

        if (authError) throw authError;
        if (!authResponse.user) throw new Error("No se pudo crear el usuario.");
    }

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
                        value={authData.password}
                        onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
                    />
                </Field>

                <Field>
                    <Button type="submit">Continuar</Button>
                </Field>

                <FieldDescription className="px-6 text-center">
                    ¿Aún no tienes una cuenta? <a href="register">Regístrate</a>
                </FieldDescription>
            </FieldGroup>
        </form>
    )
}
