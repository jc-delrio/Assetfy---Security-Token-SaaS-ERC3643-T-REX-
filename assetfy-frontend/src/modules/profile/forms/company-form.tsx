import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";

export default function CompanyForm() {
    const { company } = useAuth();

    return (
        <form>
            <FieldGroup className="grid grid-cols-12 gap-6">
                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="company">Empresa</FieldLabel>
                    <Input
                        id="company"
                        type="text"
                        placeholder="Ej: Empresa S.L."
                        className="bg-background"
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="country">País</FieldLabel>
                    <Input
                        id="country"
                        type="text"
                        placeholder="Ej: España"
                        className="bg-background"
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="name">Nombre del representante</FieldLabel>
                    <Input
                        id="name"
                        type="text"
                        placeholder="Nombre y Apellidos"
                        className="bg-background"
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="phone">CIF</FieldLabel>
                    <Input
                        id="phone"
                        type="number"
                        placeholder="Ej: B00000000"
                        className="bg-background"
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="contactEmail">Email de contacto</FieldLabel>
                    <Input
                        id="contactEmail"
                        type="email"
                        placeholder="Ej: empresa@contacto.com"
                        className="bg-background"
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="phone">Teléfono</FieldLabel>
                    <Input
                        id="phone"
                        type="number"
                        placeholder="Ej: +34 600 000 000"
                        className="bg-background"
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="col-span-12">
                    <div className="flex justify-end">
                        <Button type="submit" focusColor={company?.color}>Guardar</Button>
                    </div>
                </Field>
            </FieldGroup>
        </form>
    )
}
