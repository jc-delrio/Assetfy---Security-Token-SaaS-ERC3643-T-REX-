import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useUser } from "@/hooks/useUser";

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

export default function IdentityForm() {
    const { company, investor } = useUser();

    const accentColor = company?.color;

    return (
        <form>
            <FieldGroup className="grid grid-cols-12 gap-6">
                <Field className="col-span-12">
                    <FieldLabel htmlFor="dni">DNI / NIE / CIF</FieldLabel>
                    <Input
                        id="dni"
                        type="text"
                        placeholder="---"
                        disabled
                        className="bg-background"
                        focusColor={accentColor}
                        value={investor?.dni ?? ""}
                    />
                </Field>

                <Field className="col-span-12">
                    <FieldLabel htmlFor="identityCountry">País de residencia</FieldLabel>
                    <Select value={investor?.country ?? ""} disabled>
                        <SelectTrigger id="identityCountry" className="w-full">
                            <SelectValue placeholder="Selecciona un país" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>País</SelectLabel>
                                <SelectItem value="spain">España</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </Field>

                <Field className="col-span-12">
                    <FieldLabel htmlFor="fiscalAddress">Dirección fiscal</FieldLabel>
                    <Input
                        id="fiscalAddress"
                        type="text"
                        placeholder="---"
                        disabled
                        className="bg-background"
                        focusColor={accentColor}
                        value={investor?.address_line ?? ""}
                    />
                </Field>
            </FieldGroup>
        </form>
    )
}
