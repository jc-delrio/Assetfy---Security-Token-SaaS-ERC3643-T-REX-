import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { signUpInvestor } from "@/services/supabase.service"
import { registerInvestor } from "@/services/contracts.service"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { usePortalCompany } from "@/hooks/usePortalCompany";
import { useNavigate } from "react-router-dom"
import type { Company } from "@/types/company";

type InvestorData = {
    first_name: string;
    last_name: string;
    dni: string;
    country: string;
    address: string;
    wallet: string;
    company_id: string;
};

const TOTAL_STEPS = 2

const LOADING_STEPS = [
    "Creando tu cuenta...",
    "Configurando tu dashboard...",
    "Creando tu wallet...",
    "¡Todo listo!",
]

type RegisterFormProps = React.ComponentProps<"form"> & {
    color?: string;
    company?: Company | null;
};

export function RegisterForm({
    className,
    color,
    ...props
}: RegisterFormProps) {
    const [step, setStep] = useState(1)
    const [loadingStep, setLoadingStep] = useState(0)
    const [done, setDone] = useState(false)
    const [authData, setAuthData] = useState({
        email: "",
        password: ""
    })
    const { company } = usePortalCompany();
    const [investorData, setInvestorData] = useState<InvestorData>({
        first_name: "",
        last_name: "",
        dni: "",
        country: "",
        address: "",
        wallet: "",
        company_id: "",
    });
    const navigate = useNavigate();

    useEffect(() => {
        if (!company) return;
        setInvestorData((prev) => ({ ...prev, company_id: company.id }));
    }, [company]);

    useEffect(() => {
        if (step !== 3) return

        setLoadingStep(0)
        setDone(false)

        LOADING_STEPS.forEach((_, i) => {
            setTimeout(() => {
                setLoadingStep(i + 1)
                if (i === LOADING_STEPS.length - 1) setDone(true)
            }, i * 2000)
        })
    }, [step])

    const handleNext = (e: React.MouseEvent) => {
        e.preventDefault()
        if (step < TOTAL_STEPS) setStep(step + 1)
    }

    const handleBack = (e: React.MouseEvent) => {
        e.preventDefault()
        if (step > 1) setStep(step - 1)
    }

    const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setStep(3);

        try {
            const res = await signUpInvestor(authData.email, authData.password, "investor");
            if (!res.data.user) throw new Error("Usuario no encontrado");
            await registerInvestor({ ...investorData, id: res.data.user.id });
        } catch (fetchError: any) {
            console.error("Error al registrar al inversor en el backend:", fetchError);
            alert("Error al registrar al inversor en el backend");
        }
    }

    return (
        <form className={cn("flex flex-col gap-6", className)} {...props} onSubmit={handleSignup}>
            <FieldGroup>

                {/* Header */}
                <div className="flex flex-col gap-1">
                    <h1 className="text-lg font-medium">Crear tu cuenta</h1>
                    {step <= TOTAL_STEPS && (
                        <p className="text-sm text-balance text-muted-foreground">
                            Paso {step}/{TOTAL_STEPS}
                        </p>
                    )}
                </div>

                {/* Progress bar */}
                <div className="flex gap-1.5">
                    {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                        <div
                            key={i}
                            className={cn(
                                "h-1 flex-1 rounded-full transition-colors duration-300",
                                i + 1 <= step ? "" : "bg-muted"
                            )}
                            style={i + 1 <= step ? { background: color ?? "var(--foreground)" } : undefined}
                        />
                    ))}
                </div>

                {step === 1 && (
                    <>
                        <Field>
                            <FieldLabel htmlFor="first_name">Nombre</FieldLabel>
                            <Input
                                id="first_name"
                                type="text"
                                placeholder="Nombre"
                                className="bg-background"
                                focusColor={color}
                                value={investorData.first_name}
                                onChange={(e) => setInvestorData({ ...investorData, first_name: e.target.value })}
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="last_name">Apellidos</FieldLabel>
                            <Input
                                id="last_name"
                                type="text"
                                placeholder="Apellidos"
                                className="bg-background"
                                focusColor={color}
                                value={investorData.last_name}
                                onChange={(e) => setInvestorData({ ...investorData, last_name: e.target.value })}
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="email">Email</FieldLabel>
                            <Input
                                id="email"
                                type="email"
                                placeholder="Ej: nombre@gmail.com"
                                className="bg-background"
                                focusColor={color}
                                value={authData.email}
                                onChange={(e) => setAuthData({ ...authData, email: e.target.value })}
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                            <Input
                                id="password"
                                type="password"
                                placeholder="·······"
                                className="bg-background"
                                focusColor={color}
                                value={authData.password}
                                onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
                            />
                            <FieldDescription>Al menos 8 caracteres.</FieldDescription>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="password-confirmation">Confirmar contraseña</FieldLabel>
                            <Input
                                id="password-confirmation"
                                type="password"
                                placeholder="·······"
                                className="bg-background"
                                focusColor={color}
                            />
                        </Field>
                    </>
                )}

                {step === 2 && (
                    <>
                        <Field>
                            <FieldLabel htmlFor="dni">DNI</FieldLabel>
                            <Input
                                id="dni"
                                type="text"
                                placeholder="---"
                                className="bg-background"
                                focusColor={color}
                                value={investorData.dni}
                                onChange={(e) => setInvestorData({ ...investorData, dni: e.target.value })}
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="address">Dirección</FieldLabel>
                            <Input
                                id="address"
                                type="text"
                                placeholder="Ej: Calle Miraflores, 8"
                                className="bg-background"
                                focusColor={color}
                                value={investorData.address}
                                onChange={(e) => setInvestorData({ ...investorData, address: e.target.value })}
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="country">País</FieldLabel>
                            <Select
                                value={investorData.country}
                                onValueChange={(value) => setInvestorData({ ...investorData, country: value })}
                            >
                                <SelectTrigger id="country" className="w-full" focusColor={color}>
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
                    </>
                )}

                {/* Success */}
                {step === 3 && (
                    <div className="flex flex-col gap-3 py-2">
                        {LOADING_STEPS.map((label, i) => {
                            const isCompleted = i < loadingStep
                            const isActive = i === loadingStep
                            const isPending = i > loadingStep

                            return (
                                <div
                                    key={i}
                                    className={cn(
                                        "flex items-center gap-3 text-sm transition-opacity duration-300",
                                        isPending ? "opacity-30" : "opacity-100"
                                    )}
                                >
                                    {/* Icon */}
                                    <div className="w-5 h-5 flex items-center justify-center shrink-0">
                                        {isCompleted ? (
                                            <svg className="text-primary" width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                                                <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        ) : isActive ? (
                                            <svg className="animate-spin text-primary" width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="28" strokeDashoffset="10" strokeLinecap="round" />
                                            </svg>
                                        ) : (
                                            <svg className="text-muted-foreground" width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                                            </svg>
                                        )}
                                    </div>

                                    {/* Label */}
                                    <span className={cn(
                                        isActive && "text-foreground font-medium",
                                        isCompleted && "text-muted-foreground",
                                        isPending && "text-muted-foreground"
                                    )}>
                                        {label}
                                    </span>
                                </div>
                            )
                        })}
                        {done && (
                            <Button className="mt-2 w-full" type="button" onClick={() => navigate("/")}
                                focusColor={color}
                                style={{
                                    background: `${color ?? 'var(--foreground)'}`
                                }}
                            >
                                Acceder al dashboard
                            </Button>
                        )}
                    </div>
                )}

                {/* Acciones */}
                {step != 3 && (
                    <Field
                        className={cn(
                            "grid",
                            step > 1 ? "grid-cols-2 gap-2" : "grid-cols-1"
                        )}
                    >
                        {step > 1 && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleBack}
                                focusColor={color}
                            >
                                Atrás
                            </Button>
                        )}
                        <Button
                            type={step === TOTAL_STEPS ? "submit" : "button"}
                            onClick={step < TOTAL_STEPS ? handleNext : undefined}
                            focusColor={color}
                            style={{
                                background: `${color ?? 'var(--foreground)'}`
                            }}
                        >
                            {step === TOTAL_STEPS ? "Crear cuenta" : "Continuar"}
                        </Button>
                    </Field>
                )}

                {step === 1 && (
                    <FieldDescription className="px-6 text-center">
                        ¿Ya tienes una cuenta? <a href={`/company/${company?.portal}/login`}
                            style={{
                                color: `${color ?? 'var(--foreground)'}`
                            }}
                        >
                            Acceder
                        </a>
                    </FieldDescription>
                )}
            </FieldGroup>
        </form>
    )
}