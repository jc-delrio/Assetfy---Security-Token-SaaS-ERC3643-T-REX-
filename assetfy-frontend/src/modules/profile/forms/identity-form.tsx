import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";

export default function IdentityForm() {
    const { company } = useAuth();

    return (
        <form>
            <FieldGroup className="grid grid-cols-12 gap-6">
                <Field className="col-span-12">
                    <FieldLabel htmlFor="dni">Documento de identidad</FieldLabel>
                    <Input
                        id="dni"
                        type="text"
                        placeholder="700000000"
                        disabled
                        className="bg-background"
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="col-span-12">
                    <FieldLabel htmlFor="country">País de residencia</FieldLabel>
                    <Input
                        id="country"
                        type="text"
                        placeholder="España"
                        disabled
                        className="bg-background"
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="col-span-12">
                    <FieldLabel htmlFor="name">Dirección fiscal</FieldLabel>
                    <Input
                        id="name"
                        type="text"
                        placeholder="Calle de prueba, 1"
                        disabled
                        className="bg-background"
                        focusColor={company?.color}
                    />
                </Field>
            </FieldGroup>
        </form>
    )
}
