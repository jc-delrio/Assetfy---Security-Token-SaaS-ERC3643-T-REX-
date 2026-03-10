import { cn } from "../../../../lib/utils"
import { Button } from "../../../../components/ui/button"
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "../../../../components/ui/field"
import { Input } from "../../../../components/ui/input"

export function SignupForm({
    className,
    ...props
}: React.ComponentProps<"form">) {
    return (
        <form className={cn("flex flex-col gap-6", className)} {...props}>
            <FieldGroup>
                <div className="flex flex-col gap-1">
                    <h1 className="text-lg font-medium">Crear cuenta de empresa</h1>
                    <p className="text-sm text-balance text-muted-foreground">Paso 1/3</p>
                </div>

                <Field>
                    <FieldLabel htmlFor="name">Empresa</FieldLabel>
                    <Input
                        id="company"
                        type="text"
                        placeholder="Ej: Empresa S.L."
                        className="bg-background"
                    />
                </Field>

                <Field>
                    <FieldLabel htmlFor="name">País</FieldLabel>
                    <Input
                        id="country"
                        type="text"
                        placeholder="Ej: España"
                        className="bg-background"
                    />
                </Field>

                <Field>
                    <FieldLabel htmlFor="name">Email de contacto</FieldLabel>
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
                    <FieldDescription>
                        Al menos 8 caracteres.
                    </FieldDescription>
                </Field>

                <Field>
                    <FieldLabel htmlFor="confirm-password">Confirmar contraseña</FieldLabel>
                    <Input
                        id="confirm-password"
                        type="password"
                        className="bg-background"
                    />
                </Field>

                <Field>
                    <Button type="submit">Continuar</Button>
                </Field>

                <FieldDescription className="px-6 text-center">
                    ¿Ya tienes una cuenta? <a href="#">Acceder</a>
                </FieldDescription>
            </FieldGroup>
        </form>
    )
}
