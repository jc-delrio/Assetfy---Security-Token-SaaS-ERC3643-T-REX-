import { useState, useEffect } from "react"
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";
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

import { updateCompanyAccount, updateUserEmail, updateUserPassword } from "@/services/supabase.service";
import { updateInvestorAccount } from "@/services/contracts-sto.service";

type FormErrors = {
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
};

export default function AccountForm() {
    const { user, role, company, investor, refreshCompany, refreshInvestor } = useUser();

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [country, setCountry] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errors, setErrors] = useState<FormErrors>({});
    const [loading, setLoading] = useState(false);

    const isInvestor = role === "investor";
    const accentColor = company?.color;

    useEffect(() => {
        if (isInvestor && investor) {
            setFirstName(investor.first_name ?? "");
            setLastName(investor.last_name ?? "");
            setCountry(investor.country ?? "");
        } else if (company) {
            setFirstName(company.name ?? "");
            setCountry(company.country ?? "");
        }
        if (user) {
            setEmail(user.email ?? "");
        }
    }, [investor, company, user, isInvestor]);

    const validate = (): boolean => {
        const newErrors: FormErrors = {};

        if (isInvestor) {
            if (!firstName.trim()) newErrors.firstName = "El nombre es obligatorio";
            if (!lastName.trim()) newErrors.lastName = "Los apellidos son obligatorios";
        } else {
            if (!firstName.trim()) newErrors.firstName = "El nombre es obligatorio";
        }

        if (!email.trim()) {
            newErrors.email = "El email es obligatorio";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = "El formato del email no es válido";
        }

        if (password || confirmPassword) {
            if (password.length < 8) {
                newErrors.password = "La contraseña debe tener al menos 8 caracteres";
            }
            if (password !== confirmPassword) {
                newErrors.confirmPassword = "Las contraseñas no coinciden";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        try {
            if (isInvestor && investor) {
                await updateInvestorAccount(investor.id, firstName.trim(), lastName.trim());
                await refreshInvestor();
            } else if (company) {
                await updateCompanyAccount(company.id, firstName.trim());
                await refreshCompany();
            }

            if (email !== user?.email) {
                await updateUserEmail(email.trim());
            }

            if (password) {
                await updateUserPassword(password);
                setPassword("");
                setConfirmPassword("");
            }

            toast.success("Cuenta actualizada con éxito");
        } catch (error) {
            toast.error("Error al actualizar la cuenta");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <FieldGroup className="grid grid-cols-12 gap-6">
                {isInvestor ? (
                    <>
                        <Field className="md:col-span-6 col-span-12">
                            <FieldLabel htmlFor="firstName">Nombre</FieldLabel>
                            <Input
                                id="firstName"
                                type="text"
                                placeholder="Nombre"
                                className="bg-background"
                                focusColor={accentColor}
                                value={firstName}
                                onChange={(e) => {
                                    setFirstName(e.target.value);
                                    setErrors({ ...errors, firstName: undefined });
                                }}
                            />
                            {errors.firstName && <FieldError>{errors.firstName}</FieldError>}
                        </Field>

                        <Field className="md:col-span-6 col-span-12">
                            <FieldLabel htmlFor="lastName">Apellidos</FieldLabel>
                            <Input
                                id="lastName"
                                type="text"
                                placeholder="Apellidos"
                                className="bg-background"
                                focusColor={accentColor}
                                value={lastName}
                                onChange={(e) => {
                                    setLastName(e.target.value);
                                    setErrors({ ...errors, lastName: undefined });
                                }}
                            />
                            {errors.lastName && <FieldError>{errors.lastName}</FieldError>}
                        </Field>
                    </>
                ) : (
                    <Field className="col-span-12">
                        <FieldLabel htmlFor="firstName">Nombre</FieldLabel>
                        <Input
                            id="firstName"
                            type="text"
                            placeholder="Nombre y Apellidos"
                            className="bg-background"
                            focusColor={accentColor}
                            value={firstName}
                            onChange={(e) => {
                                setFirstName(e.target.value);
                                setErrors({ ...errors, firstName: undefined });
                            }}
                        />
                        {errors.firstName && <FieldError>{errors.firstName}</FieldError>}
                    </Field>
                )}

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="userEmail">Email</FieldLabel>
                    <Input
                        id="userEmail"
                        type="email"
                        placeholder="Ej: tu@gmail.com"
                        className="bg-background"
                        focusColor={accentColor}
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            setErrors({ ...errors, email: undefined });
                        }}
                    />
                    {errors.email && <FieldError>{errors.email}</FieldError>}
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="country">País</FieldLabel>
                    <Select value={country} disabled>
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
                        placeholder="·······"
                        className="bg-background"
                        focusColor={accentColor}
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setErrors({ ...errors, password: undefined });
                        }}
                    />
                    {errors.password && <FieldError>{errors.password}</FieldError>}
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="confirm-password">Confirmar nueva contraseña</FieldLabel>
                    <Input
                        id="confirm-password"
                        type="password"
                        placeholder="·······"
                        className="bg-background"
                        focusColor={accentColor}
                        value={confirmPassword}
                        onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            setErrors({ ...errors, confirmPassword: undefined });
                        }}
                    />
                    {errors.confirmPassword && <FieldError>{errors.confirmPassword}</FieldError>}
                </Field>

                <Field className="col-span-12">
                    <div className="flex justify-end">
                        <Button type="submit" focusColor={accentColor} disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 className="animate-spin" />
                                    <span>Guardando</span>
                                </>
                            ) : (
                                "Guardar"
                            )}
                        </Button>
                    </div>
                </Field>
            </FieldGroup>
        </form>
    )
}
