import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Button } from "@/components/ui/button";
import { CardDescription, } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import FormCard from "@/components/ui/form-card";

type ProjectData = {
    type: string;
    region: string;
    status: string;
    projectName: string;
    projectDescription: string;
};

type TokenData = {
    totalSupply: string;
    tokenPrice: string;
    tokenSymbol: string;
    tokenLogo: File | null;
};

type DocumentData = {
    document: File | null;
    profitability: string;
    otherDocuments: File | null;
};

export default function CreatePage() {
    const [currentStep, setCurrentStep] = useState(1);

    const [projectData, setProjectData] = useState<ProjectData>({
        type: "",
        region: "",
        status: "",
        projectName: "",
        projectDescription: "",
    });

    const [tokenData, setTokenData] = useState<TokenData>({
        totalSupply: "",
        tokenPrice: "",
        tokenSymbol: "",
        tokenLogo: null,
    });

    const [documentData, setDocumentData] = useState<DocumentData>({
        document: null,
        profitability: "",
        otherDocuments: null,
    });

    const isStep1Valid =
        projectData.type.trim() !== "" &&
        projectData.region.trim() !== "" &&
        projectData.status.trim() !== "" &&
        projectData.projectName.trim() !== "" &&
        projectData.projectDescription.trim() !== "";

    const isStep2Valid =
        tokenData.totalSupply.trim() !== "" &&
        tokenData.tokenPrice.trim() !== "" &&
        tokenData.tokenSymbol.trim() !== "";

    const isStep3Valid =
        documentData.profitability.trim() !== "";

    const handleStep1Submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isStep1Valid) setCurrentStep(2);
    };

    const handleStep2Submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isStep2Valid) setCurrentStep(3);
    };

    const handleStep3Submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isStep3Valid) setCurrentStep(4);
    };

    const handleCreateProject = async () => {
        console.log({
            project: projectData,
            tokenomics: tokenData,
            documents: documentData,
        });

        // 1. Obtener la direccion STO de la compañia que registra el activo (supabase via backend)
        // TODO
        /*const stoAddress = await fetch('http://localhost:3000/api/companies/sto-address', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
        */
        const stoAddress = "0x9A676e781A523b5d0C0e43731313A708CB607508";

        // 2. Pasar STO Nombre y simbolo para generar el contrato del security token
        // TODO
        const tokenName = projectData.projectName;
        const tokenSymbol = tokenData.tokenSymbol;

        // 3. Llamada a backend para desplegar security token
        try {
            const response = await fetch('http://localhost:3000/api/assets/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ stoAddress, tokenName, tokenSymbol })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Error del servidor: ${response.status}`);
            }

            const dataAsset = await response.json();
            if (!dataAsset.success) throw new Error(dataAsset.error);

            console.log("Asset registrado correctamente:", dataAsset);

        } catch (fetchError: any) {
            console.error("Error al registrar el asset en el backend:", fetchError);
            alert("Error al registrar el asset en el backend");
        }
    };

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-6">
                <div className="w-full flex md:flex-row flex-col md:items-center items-start justify-between md:gap-0 gap-4">
                    <div className="flex items-center gap-3">
                        <Link to="/projects">
                            <Button variant={"outline"} size={"icon-xl"}>
                                <ArrowLeft />
                            </Button>
                        </Link>

                        <div className="flex flex-col">
                            <p className="font-medium">Crea un nuevo proyecto</p>
                            <p className="text-sm text-neutral-500">Completa la información para el nuevo proyecto</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <AnimatePresence>
                            {currentStep > 3 && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.25 }}
                                >
                                    <Button onClick={handleCreateProject}>Crear proyecto</Button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    {/* Step 1 */}
                    <FormCard
                        headerBefore={
                            <div className="w-full flex items-center gap-2">
                                <CardDescription>Paso 1/3</CardDescription>
                                {currentStep > 1 && (
                                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                                )}
                            </div>
                        }
                        title="Proyecto"
                        description="Completa la información principal del proyecto"
                        animationKey={currentStep === 1 ? "form" : "summary"}
                    >
                        {currentStep === 1 ? (
                            <form onSubmit={handleStep1Submit}>
                                <FieldGroup className="grid grid-cols-12 gap-6">
                                    <Field className="md:col-span-6 col-span-12">
                                        <FieldLabel htmlFor="type">Tipo</FieldLabel>
                                        <Input
                                            id="type"
                                            type="text"
                                            placeholder=""
                                            className="bg-background"
                                            value={projectData.type}
                                            onChange={(e) => setProjectData({ ...projectData, type: e.target.value })}
                                        />
                                    </Field>

                                    <Field className="md:col-span-6 col-span-12">
                                        <FieldLabel htmlFor="region">Región permitida</FieldLabel>
                                        <Input
                                            id="region"
                                            type="text"
                                            placeholder=""
                                            className="bg-background"
                                            value={projectData.region}
                                            onChange={(e) => setProjectData({ ...projectData, region: e.target.value })}
                                        />
                                    </Field>

                                    <Field className="col-span-12">
                                        <FieldLabel htmlFor="status">Estado</FieldLabel>
                                        <Input
                                            id="status"
                                            type="text"
                                            placeholder=""
                                            className="bg-background"
                                            value={projectData.status}
                                            onChange={(e) => setProjectData({ ...projectData, status: e.target.value })}
                                        />
                                    </Field>

                                    <Field className="col-span-12">
                                        <FieldLabel htmlFor="projectName">Nombre del proyecto</FieldLabel>
                                        <Input
                                            id="projectName"
                                            type="text"
                                            placeholder=""
                                            className="bg-background"
                                            value={projectData.projectName}
                                            onChange={(e) => setProjectData({ ...projectData, projectName: e.target.value })}
                                        />
                                    </Field>

                                    <Field className="col-span-12">
                                        <FieldLabel htmlFor="projectDescription">Descripción del proyecto</FieldLabel>
                                        <Input
                                            id="projectDescription"
                                            type="text"
                                            placeholder=""
                                            className="bg-background"
                                            value={projectData.projectDescription}
                                            onChange={(e) => setProjectData({ ...projectData, projectDescription: e.target.value })}
                                        />
                                    </Field>

                                    <Field className="col-span-12">
                                        <div className="flex justify-end">
                                            <Button type="submit" disabled={!isStep1Valid}>
                                                Continuar
                                            </Button>
                                        </div>
                                    </Field>
                                </FieldGroup>
                            </form>
                        ) : (
                            <div className="py-2 flex flex-col gap-2 text-sm text-muted-foreground">
                                <p><span className="font-medium text-foreground">Tipo:</span> {projectData.type}</p>
                                <p><span className="font-medium text-foreground">Región:</span> {projectData.region}</p>
                                <p><span className="font-medium text-foreground">Estado:</span> {projectData.status}</p>
                                <p><span className="font-medium text-foreground">Nombre:</span> {projectData.projectName}</p>
                                <p><span className="font-medium text-foreground">Descripción:</span> {projectData.projectDescription}</p>
                                <button
                                    className="text-xs text-primary underline text-left mt-1 w-fit"
                                    onClick={() => setCurrentStep(1)}
                                >
                                    Editar
                                </button>
                            </div>
                        )}
                    </FormCard>

                    {/* Step 2 */}
                    <FormCard
                        headerBefore={
                            <div className="w-full flex items-center gap-2">
                                <CardDescription>Paso 2/3</CardDescription>
                                {currentStep > 2 && (
                                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                                )}
                            </div>
                        }
                        title="Tokenomics"
                        description="Completa la información sobre el token que representará al proyecto"
                        animationKey={currentStep === 2 ? "form" : "summary"}
                        className={cn(
                            "transition-all duration-300",
                            currentStep < 2 && "opacity-50 pointer-events-none"
                        )}
                    >
                        {currentStep < 2 ? (
                            <div className="py-4 flex items-center gap-2 text-sm text-muted-foreground">
                                <Lock className="w-4 h-4" />
                                <span>Completa el paso anterior para desbloquear</span>
                            </div>
                        ) : currentStep === 2 ? (
                            <form onSubmit={handleStep2Submit}>
                                <FieldGroup className="grid grid-cols-12 gap-6">
                                    <Field className="md:col-span-6 col-span-12">
                                        <FieldLabel htmlFor="totalSupply">Supply total</FieldLabel>
                                        <Input
                                            id="totalSupply"
                                            type="number"
                                            placeholder="0"
                                            className="bg-background"
                                            value={tokenData.totalSupply}
                                            onChange={(e) => setTokenData({ ...tokenData, totalSupply: e.target.value })}
                                        />
                                    </Field>

                                    <Field className="md:col-span-6 col-span-12">
                                        <FieldLabel htmlFor="tokenPrice">Precio</FieldLabel>
                                        <Input
                                            id="tokenPrice"
                                            type="number"
                                            placeholder="0,00"
                                            className="bg-background"
                                            value={tokenData.tokenPrice}
                                            onChange={(e) => setTokenData({ ...tokenData, tokenPrice: e.target.value })}
                                        />
                                    </Field>

                                    <Field className="md:col-span-6 col-span-12">
                                        <FieldLabel htmlFor="tokenSymbol">Símbolo</FieldLabel>
                                        <Input
                                            id="tokenSymbol"
                                            type="text"
                                            placeholder="Ej: #ASSY1"
                                            className="bg-background"
                                            value={tokenData.tokenSymbol}
                                            onChange={(e) => setTokenData({ ...tokenData, tokenSymbol: e.target.value })}
                                        />
                                    </Field>

                                    <Field className="md:col-span-6 col-span-12">
                                        <FieldLabel htmlFor="tokenLogo">Logo</FieldLabel>
                                        <Input
                                            id="tokenLogo"
                                            type="file"
                                            className="bg-background"
                                            onChange={(e) => setTokenData({ ...tokenData, tokenLogo: e.target.files?.[0] ?? null })}
                                        />
                                    </Field>

                                    <Field className="col-span-12">
                                        <div className="flex justify-end">
                                            <Button type="submit" disabled={!isStep2Valid}>
                                                Continuar
                                            </Button>
                                        </div>
                                    </Field>
                                </FieldGroup>
                            </form>
                        ) : (
                            <div className="py-2 flex flex-col gap-2 text-sm text-muted-foreground">
                                <p><span className="font-medium text-foreground">Supply:</span> {tokenData.totalSupply}</p>
                                <p><span className="font-medium text-foreground">Precio:</span> {tokenData.tokenPrice}</p>
                                <p><span className="font-medium text-foreground">Símbolo:</span> {tokenData.tokenSymbol}</p>
                                <p><span className="font-medium text-foreground">Logo:</span> ...</p>
                                <button
                                    className="text-xs text-primary underline text-left mt-1 w-fit"
                                    onClick={() => setCurrentStep(2)}
                                >
                                    Editar
                                </button>
                            </div>
                        )}
                    </FormCard>

                    {/* Step 3 */}
                    <FormCard
                        headerBefore={
                            <div className="w-full flex items-center gap-2">
                                <CardDescription>Paso 3/3</CardDescription>
                                {currentStep > 3 && (
                                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                                )}
                            </div>
                        }
                        title="Tipo: Documento"
                        description="Completa la información sobre el tipo de token"
                        animationKey={currentStep === 3 ? "form" : "summary"}
                        className={cn(
                            "transition-all duration-300",
                            currentStep < 3 && "opacity-50 pointer-events-none"
                        )}
                    >
                        {currentStep < 3 ? (
                            <div className="py-4 flex items-center gap-2 text-sm text-muted-foreground">
                                <Lock className="w-4 h-4" />
                                <span>Completa el paso anterior para desbloquear</span>
                            </div>
                        ) : currentStep === 3 ? (
                            <form onSubmit={handleStep3Submit}>
                                <FieldGroup className="grid grid-cols-12 gap-6">
                                    <Field className="md:col-span-6 col-span-12">
                                        <FieldLabel htmlFor="document">Documento</FieldLabel>
                                        <Input
                                            id="document"
                                            type="file"
                                            className="bg-background"
                                            onChange={(e) => setDocumentData({ ...documentData, document: e.target.files?.[0] ?? null })}
                                        />
                                    </Field>

                                    <Field className="md:col-span-6 col-span-12">
                                        <FieldLabel htmlFor="profitability">Rentabilidad</FieldLabel>
                                        <Input
                                            id="profitability"
                                            type="number"
                                            placeholder="0,00"
                                            className="bg-background"
                                            value={documentData.profitability}
                                            onChange={(e) => setDocumentData({ ...documentData, profitability: e.target.value })}
                                        />
                                    </Field>

                                    <Field className="col-span-12">
                                        <FieldLabel htmlFor="otherDocuments">Otra documentación</FieldLabel>
                                        <Input
                                            id="otherDocuments"
                                            type="file"
                                            className="bg-background"
                                            onChange={(e) => setDocumentData({ ...documentData, otherDocuments: e.target.files?.[0] ?? null })}
                                        />
                                    </Field>

                                    <Field className="col-span-12">
                                        <div className="flex justify-end">
                                            <Button type="submit" disabled={!isStep3Valid}>
                                                Guardar
                                            </Button>
                                        </div>
                                    </Field>
                                </FieldGroup>
                            </form>
                        ) : (
                            <div className="py-2 flex flex-col gap-2 text-sm text-muted-foreground">
                                <p><span className="font-medium text-foreground">Documento:</span> ....</p>
                                <p><span className="font-medium text-foreground">Rentabilidad:</span> {documentData.profitability}</p>
                                <p><span className="font-medium text-foreground">Otra documentación:</span> ....</p>
                                <button
                                    className="text-xs text-primary underline text-left mt-1 w-fit"
                                    onClick={() => setCurrentStep(3)}
                                >
                                    Editar
                                </button>
                            </div>
                        )}
                    </FormCard>
                </div>
            </div>
        </DashboardLayout>
    );
}
