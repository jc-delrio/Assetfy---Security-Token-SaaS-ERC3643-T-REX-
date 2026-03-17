import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function AccountForm() {
    return (
        <form>
            <FieldGroup className="grid grid-cols-12 gap-6">
                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="userName">Nombre</FieldLabel>
                    <Input
                        id="userName"
                        type="text"
                        placeholder="Nombre y Apellidos"
                        className="bg-background"
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="userEmail">Email</FieldLabel>
                    <Input
                        id="userEmail"
                        type="email"
                        placeholder="Ej: tu@gmail.com"
                        className="bg-background"
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="password">Nueva contraseña</FieldLabel>
                    <Input
                        id="password"
                        type="password"
                        className="bg-background"
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="confirm-password">Confirmar nueva contraseña</FieldLabel>
                    <Input
                        id="confirm-password"
                        type="password"
                        className="bg-background"
                    />
                </Field>

                <Field className="col-span-12">
                    <div className="flex justify-end">
                        <Button type="submit">Guardar</Button>
                    </div>
                </Field>
            </FieldGroup>
        </form>
    )
}
