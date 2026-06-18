import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldError,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { signUpUser, signOut } from "@/services/supabase.service"
import { registerCompany } from "@/services/contracts-sto.service"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useNavigate } from "react-router-dom"
import { useUser } from "@/hooks/useUser"

type CompanyData = {
    company: string;
    country: string;
    logo: File | null;
    wallet: string;
};

const TOTAL_STEPS = 2

const LOADING_STEPS = [
    "Creando tu cuenta...",
    "Configurando tu portal...",
    "Vinculando wallet de empresa...",
    "¡Todo listo!",
]

export function SignupForm({
    className,
    ...props
}: React.ComponentProps<"form">) {
    const [step, setStep] = useState(1)
    const [loadingStep, setLoadingStep] = useState(0)
    const [done, setDone] = useState(false)
    const [registered, setRegistered] = useState(false)
    const [registerError, setRegisterError] = useState("")
    const [companyData, setCompanyData] = useState<CompanyData>({
        company: "",
        country: "",
        logo: null,
        wallet: "",
    });
    const [authData, setAuthData] = useState({ email: "", password: "", confirmPassword: "" })
    const [errors, setErrors] = useState<Record<string, string>>({});
    const { setRegistering } = useUser();
    const navigate = useNavigate();

    useEffect(() => {
        if (step !== 3) return

        setLoadingStep(0)
        setDone(false)

        // Avanza los 3 primeros pasos por timer (2s cada uno)
        // "¡Todo listo!" queda girando hasta que el backend termine
        for (let i = 0; i < LOADING_STEPS.length - 1; i++) {
            setTimeout(() => {
                setLoadingStep(i + 1)
            }, i * 2000)
        }
    }, [step])

    // Completa la animación cuando el backend ha terminado Y los 3 primeros pasos ya avanzaron
    useEffect(() => {
        if (loadingStep >= 3 && registered) {
            setLoadingStep(LOADING_STEPS.length)
            setDone(true)
        }
    }, [loadingStep, registered])

    const validateStep1 = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!companyData.company.trim()) {
            newErrors.company = "El nombre de la empresa es obligatorio";
        }

        if (!companyData.country) {
            newErrors.country = "El país es obligatorio";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateStep2 = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!authData.email.trim()) {
            newErrors.email = "El email es obligatorio";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authData.email)) {
            newErrors.email = "El email no es válido";
        }

        if (!authData.password) {
            newErrors.password = "La contraseña es obligatoria";
        } else if (authData.password.length < 8) {
            newErrors.password = "La contraseña debe tener al menos 8 caracteres";
        }

        if (!authData.confirmPassword) {
            newErrors.confirmPassword = "Debes confirmar la contraseña";
        } else if (authData.password !== authData.confirmPassword) {
            newErrors.confirmPassword = "Las contraseñas no coinciden";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = (e: React.MouseEvent) => {
        e.preventDefault()
        if (step === 1 && !validateStep1()) return;
        if (step < TOTAL_STEPS) setStep(step + 1)
    }

    const handleBack = (e: React.MouseEvent) => {
        e.preventDefault()
        setErrors({});
        if (step > 1) setStep(step - 1)
    }

    const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validateStep2()) return;

        setStep(3);
        setRegistered(false);
        setRegisterError("");
        setRegistering(true);

        try {
            const res = await signUpUser(authData.email, authData.password, "company");
            if (!res.data.user) throw new Error("Usuario no encontrado");

            await registerCompany({ ...companyData, id: res.data.user.id }, companyData.logo);
            await signOut();
            setRegistered(true);
        } catch (fetchError: any) {
            console.error("Error al registrar la compañía en el backend:", fetchError);
            setRegisterError("Ha ocurrido un error al crear tu cuenta. Inténtalo de nuevo.");
        } finally {
            setRegistering(false);
        }
    };

    return (
        <form className={cn("flex flex-col gap-6", className)} {...props} onSubmit={handleSignup}>
            <FieldGroup>

                {/* Header */}
                <div className="flex flex-col gap-1">
                    <h1 className="text-lg font-medium">Crear cuenta de empresa</h1>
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
                                i + 1 <= step ? "bg-primary" : "bg-muted"
                            )}
                        />
                    ))}
                </div>

                {step === 1 && (
                    <>
                        <Field>
                            <FieldLabel htmlFor="company">Empresa</FieldLabel>
                            <Input
                                id="company"
                                type="text"
                                placeholder="Ej: Empresa S.L."
                                className="bg-background"
                                value={companyData.company}
                                onChange={(e) => setCompanyData({ ...companyData, company: e.target.value })}
                            />
                            {errors.company && <FieldError>{errors.company}</FieldError>}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="country">País</FieldLabel>
                            <Select
                                value={companyData.country}
                                onValueChange={(value) => setCompanyData({ ...companyData, country: value })}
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
                            {errors.country && <FieldError>{errors.country}</FieldError>}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="logo">Logo</FieldLabel>
                            <Input
                                id="logo"
                                type="file"
                                className="pt-2"
                                onChange={(e) => setCompanyData({ ...companyData, logo: e.target.files?.[0] ?? null })}
                            />
                        </Field>
                    </>
                )}

                {step === 2 && (
                    <>
                        <Field>
                            <FieldLabel htmlFor="email">Email de acceso</FieldLabel>
                            <Input
                                id="email"
                                type="email"
                                placeholder="Ej: empresa@email.com"
                                className="bg-background"
                                value={authData.email}
                                onChange={(e) => setAuthData({ ...authData, email: e.target.value })}
                            />
                            {errors.email && <FieldError>{errors.email}</FieldError>}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                            <Input
                                id="password"
                                type="password"
                                className="bg-background"
                                value={authData.password}
                                onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
                            />
                            <FieldDescription>Al menos 8 caracteres.</FieldDescription>
                            {errors.password && <FieldError>{errors.password}</FieldError>}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="confirm-password">
                                Confirmar contraseña
                            </FieldLabel>
                            <Input
                                id="confirm-password"
                                type="password"
                                className="bg-background"
                                value={authData.confirmPassword}
                                onChange={(e) => setAuthData({ ...authData, confirmPassword: e.target.value })}
                            />
                            {errors.confirmPassword && <FieldError>{errors.confirmPassword}</FieldError>}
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
                            <Button className="mt-2 w-full" type="button" onClick={() => navigate("/")}>
                                Iniciar sesión
                            </Button>
                        )}
                        {registerError && (
                            <p className="mt-2 text-xs text-center text-red-600">{registerError}</p>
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
                            >
                                Atrás
                            </Button>
                        )}
                        <Button
                            type={step === TOTAL_STEPS ? "submit" : "button"}
                            onClick={step < TOTAL_STEPS ? handleNext : undefined}
                        >
                            {step === TOTAL_STEPS ? "Crear cuenta" : "Continuar"}
                        </Button>
                    </Field>
                )}

                {step === 1 && (
                    <FieldDescription className="px-6 text-center">
                        ¿Ya tienes una cuenta? <a href="/">Acceder</a>
                    </FieldDescription>
                )}
            </FieldGroup>
        </form>
    )
}