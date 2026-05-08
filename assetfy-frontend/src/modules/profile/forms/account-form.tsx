import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";
import { useState, useEffect } from "react"
import type { Account } from "../types/account";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

export default function AccountForm() {
    const { user, company } = useAuth();

    const [accountData, setAccountData] = useState<Account>({
        name: "",
        email: "",
        password: "",
    });

    useEffect(() => {
        if (!company) return;
        if (!user) return;
        setAccountData({
            name: company.name ?? "",
            email: user?.email ?? "",
        });
    }, [company, user]);

    return (
        <form>
            <FieldGroup className="grid grid-cols-12 gap-6">
                <Field className="col-span-12">
                    <FieldLabel htmlFor="userName">Nombre</FieldLabel>
                    <Input
                        id="userName"
                        type="text"
                        placeholder="Nombre y Apellidos"
                        className="bg-background"
                        focusColor={company?.color}
                        value={accountData.name}
                        onChange={(e) => setAccountData({ ...accountData, name: e.target.value })}
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="userEmail">Email</FieldLabel>
                    <Input
                        id="userEmail"
                        type="email"
                        placeholder="Ej: tu@gmail.com"
                        className="bg-background"
                        focusColor={company?.color}
                        value={accountData.email}
                        onChange={(e) => setAccountData({ ...accountData, email: e.target.value })}
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="country">País</FieldLabel>
                    <Select
                        value={company?.country}
                    >
                        <SelectTrigger id="country" className="w-full">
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

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="password">Nueva contraseña</FieldLabel>
                    <Input
                        id="password"
                        type="password"
                        className="bg-background"
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="confirm-password">Confirmar nueva contraseña</FieldLabel>
                    <Input
                        id="confirm-password"
                        type="password"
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
