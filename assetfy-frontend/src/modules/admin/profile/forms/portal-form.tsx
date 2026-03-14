import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function PortalForm() {
    return (
        <form>
            <FieldGroup className="grid grid-cols-12 gap-4">
                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="portalName">Nombre del portal</FieldLabel>
                    <Input
                        id="portalName"
                        type="text"
                        placeholder="mi-empresa"
                        className="bg-background"
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="mainColor">Color principal</FieldLabel>
                    <Input
                        id="mainColor"
                        type="text"
                        placeholder="#000000"
                        className="bg-background"
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="logo">Logo</FieldLabel>
                    <Input
                        id="logo"
                        type="file"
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
