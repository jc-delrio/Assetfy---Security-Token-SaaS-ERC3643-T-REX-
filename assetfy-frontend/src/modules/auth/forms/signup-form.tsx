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
import { useNavigate } from "react-router-dom"
import { supabase } from "@/services/supabase"

type CompanyData = {
    company: string;
    country: string;
    portal: string;
    color: string;
    logo: string;
    wallet: string;
};

const TOTAL_STEPS = 3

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
    const [companyData, setCompanyData] = useState<CompanyData>({
        company: "",
        country: "",
        portal: "",
        color: "",
        logo: "",
        wallet: "",
    });
    const [authData, setAuthData] = useState({ email: "", password: "" })

    const navigate = useNavigate();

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

        setStep(4);

        try {
            const { data: authResponse, error: authError } = await supabase.auth.signUp({
                email: authData.email,
                password: authData.password,
            });

            if (authError) throw authError;
            if (!authResponse.user) throw new Error("No se pudo crear el usuario.");

            const response = await fetch('http://localhost:3000/api/companies/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ companyData: { ...companyData, id: authResponse.user.id } })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Error del servidor: ${response.status}`);
            }

            const dataCompany = await response.json();
            if (!dataCompany.success) throw new Error(dataCompany.error);

            console.log("Compañia registrada correctamente:", dataCompany);
            navigate("/");

        } catch (fetchError: any) {
            console.error("Error al registrar la compañia en el backend:", fetchError);
            alert("Error al registrar la compañia en el backend");
        }
    }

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
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="country">País</FieldLabel>
                            <Input
                                id="country"
                                type="text"
                                placeholder="Ej: España"
                                className="bg-background"
                                value={companyData.country}
                                onChange={(e) => setCompanyData({ ...companyData, country: e.target.value })}
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="email">Email de contacto</FieldLabel>
                            <Input
                                id="email"
                                type="email"
                                placeholder="Ej: empresa@email.com"
                                className="bg-background"
                                value={authData.email}
                                onChange={(e) => setAuthData({ ...authData, email: e.target.value })}
                            />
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
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="confirm-password">
                                Confirmar contraseña
                            </FieldLabel>
                            <Input
                                id="confirm-password"
                                type="password"
                                className="bg-background"
                            />
                        </Field>
                    </>
                )}

                {step === 2 && (
                    <>
                        <Field>
                            <FieldLabel htmlFor="portalName">Nombre del portal</FieldLabel>
                            <Input
                                name="portalName"
                                id="portalName"
                                type="text"
                                placeholder="Ej: company.assetfy.es"
                                className="bg-background"
                                value={companyData.portal}
                                onChange={(e) => setCompanyData({ ...companyData, portal: e.target.value })}
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="mainColor">Color principal</FieldLabel>
                            <Input
                                name="mainColor"
                                id="mainColor"
                                type="text"
                                placeholder="#000000"
                                className="bg-background"
                                value={companyData.color}
                                onChange={(e) => setCompanyData({ ...companyData, color: e.target.value })}
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="companyLogo">Logo de empresa</FieldLabel>
                            <Input
                                id="companyLogo"
                                type="file"
                                className="bg-background"
                                value={companyData.logo}
                                onChange={(e) => setCompanyData({ ...companyData, logo: e.target.value })}
                            />
                        </Field>

                        <FieldDescription className="px-6 text-center text-sm">
                            <a href="#">Completar información más tarde</a>
                        </FieldDescription>
                    </>
                )}

                {step === 3 && (
                    <>
                        <Field>
                            <div className="h-12 w-full flex items-center px-4 text-sm border rounded-lg">
                                Conectar wallet
                            </div>
                            <div className="h-12 w-full flex items-center px-4 text-sm border rounded-lg">
                                Wallet custodiada por Assetfy
                            </div>
                        </Field>

                        <FieldDescription className="px-6 text-center text-sm">
                            <a href="#">Completar información más tarde</a>
                        </FieldDescription>
                    </>
                )}

                {/* Success */}
                {step === 4 && (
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
                            <Button className="mt-2 w-full" type="button" asChild>
                                <a href="/projects">Ir al dashboard</a>
                            </Button>
                        )}
                    </div>
                )}

                {/* Acciones */}
                {step != 4 && (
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