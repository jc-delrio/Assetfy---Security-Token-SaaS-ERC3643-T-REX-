import { cn } from "../../../../lib/utils"
import { Button } from "../../../../components/ui/button"
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "../../../../components/ui/field"
import { Input } from "../../../../components/ui/input"

export function LoginForm({
    className,
    ...props
}: React.ComponentProps<"form">) {
    return (
        <form className={cn("flex flex-col gap-6", className)} {...props}>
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
                    />
                </Field>

                <Field>
                    <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                    <Input
                        id="password"
                        type="password"
                        className="bg-background"
                    />
                </Field>

                <Field>
                    <Button type="submit">Continuar</Button>
                </Field>

                <FieldDescription className="px-6 text-center">
                    ¿Aún no tienes una cuenta? <a href="#">Regístrate</a>
                </FieldDescription>
            </FieldGroup>
        </form>
    )
}
