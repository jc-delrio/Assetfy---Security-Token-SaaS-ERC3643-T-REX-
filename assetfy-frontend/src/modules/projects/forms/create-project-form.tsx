import { useState } from "react"
import { useNavigate } from 'react-router-dom';
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Field,
    FieldGroup,
    FieldLabel,
    FieldDescription,
    FieldError,
} from "@/components/ui/field"
import { Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { supabase } from "@/services/supabase.service";
import { registerAsset } from "@/services/contracts-sto.service";
import { useUser } from "@/hooks/useUser";
import { useProjects } from "@/hooks/useProjects";

type ProjectData = {
    type: string;
    region: string;
    status: string;
    projectName: string;
    projectDescription: string;
    tokenSymbol: string;
    profitability: string;
};

const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpg", "image/jpeg"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB

export function CreateProjectForm({
    className,
    ...props
}: React.ComponentProps<"form">) {
    const { company } = useUser();
    const { refreshProjects } = useProjects();

    const [projectData, setProjectData] = useState<ProjectData>({
        type: "",
        region: "",
        status: "",
        projectName: "",
        projectDescription: "",
        tokenSymbol: "",
        profitability: ""
    });
    const [coverImage, setCoverImage] = useState<File | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!projectData.type) {
            newErrors.type = "El tipo es obligatorio";
        }

        if (!projectData.region) {
            newErrors.region = "La región es obligatoria";
        }

        if (!projectData.projectName.trim()) {
            newErrors.projectName = "El nombre es obligatorio";
        }

        if (!projectData.tokenSymbol.trim()) {
            newErrors.tokenSymbol = "El símbolo es obligatorio";
        }

        if (!projectData.profitability) {
            newErrors.profitability = "La rentabilidad es obligatoria";
        } else if (!Number.isInteger(Number(projectData.profitability))) {
            newErrors.profitability = "La rentabilidad debe ser un número entero";
        }

        if (coverImage) {
            if (!ALLOWED_IMAGE_TYPES.includes(coverImage.type)) {
                newErrors.coverImage = "Solo se permiten imágenes PNG, JPG o JPEG";
            } else if (coverImage.size > MAX_IMAGE_SIZE) {
                newErrors.coverImage = "La imagen no puede superar los 2 MB";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const uploadCoverImage = async (assetId: string, file: File): Promise<void> => {
        const formData = new FormData();
        formData.append("assetId", assetId);
        formData.append("coverImage", file);

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/assets/cover-image`, {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error("Error al subir la imagen:", errorData.error);
            }
        } catch (error) {
            console.error("Error al subir la imagen:", error);
        }
    };

    const handleCreateProject = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);

        const companyID = await supabase.auth.getUser().then((res) => { return res.data.user?.id });

        if (!companyID) {
            console.error("No se ha encontrado el companyID");
            setLoading(false);
            return;
        }

        const assetData = {
            type: projectData.type,
            region: projectData.region,
            name: projectData.projectName,
            description: projectData.projectDescription,
            symbol: projectData.tokenSymbol,
            profitability: projectData.profitability
        };

        const { result } = await registerAsset(companyID, assetData);
        if (!result) {
            setLoading(false);
            toast.error("Error al crear el proyecto");
            return;
        }

        // Subir imagen de portada si existe
        if (coverImage && result.assetId) {
            await uploadCoverImage(result.assetId, coverImage);
        }

        setLoading(false);
        toast.success("Proyecto creado con éxito");
        await refreshProjects();
        navigate("/projects");
    };

    return (
        <form className={cn("flex flex-col gap-6", className)} {...props} onSubmit={handleCreateProject}>
            <FieldGroup className="grid grid-cols-12 gap-6">
                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="type">Tipo</FieldLabel>
                    <Select
                        value={projectData.type}
                        onValueChange={(value) => setProjectData({ ...projectData, type: value })}
                    >
                        <SelectTrigger id="type" className="w-full">
                            <SelectValue placeholder="Selecciona un tipo" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectItem value="document">Documento</SelectItem>
                                <SelectItem value="realState">Inmobiliario</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                    {errors.type && <FieldError>{errors.type}</FieldError>}
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="region">Región</FieldLabel>
                    <Select
                        value={projectData.region}
                        onValueChange={(value) => setProjectData({ ...projectData, region: value })}
                    >
                        <SelectTrigger id="region" className="w-full">
                            <SelectValue placeholder="Selecciona una región" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectItem value="spain">España</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                    {errors.region && <FieldError>{errors.region}</FieldError>}
                </Field>

                <Field className="col-span-12">
                    <FieldLabel htmlFor="projectName">Nombre</FieldLabel>
                    <Input
                        id="projectName"
                        type="text"
                        placeholder="Ej: Edificio Norte, Factura 2026..."
                        className="bg-background"
                        value={projectData.projectName}
                        onChange={(e) => setProjectData({ ...projectData, projectName: e.target.value })}
                        focusColor={company?.color}
                    />
                    {errors.projectName && <FieldError>{errors.projectName}</FieldError>}
                </Field>

                <Field className="col-span-12">
                    <FieldLabel htmlFor="projectDescription">Descripción</FieldLabel>
                    <Textarea
                        id="projectDescription"
                        value={projectData.projectDescription}
                        onChange={(e) => setProjectData({ ...projectData, projectDescription: e.target.value })}
                        focusColor={company?.color}
                    ></Textarea>
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="tokenSymbol">Símbolo</FieldLabel>
                    <Input
                        id="tokenSymbol"
                        type="text"
                        placeholder="Ej: EN23, FAC26"
                        className="bg-background"
                        value={projectData.tokenSymbol}
                        onChange={(e) => setProjectData({ ...projectData, tokenSymbol: e.target.value })}
                        focusColor={company?.color}
                    />
                    {errors.tokenSymbol && <FieldError>{errors.tokenSymbol}</FieldError>}
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="profitability">Rentabilidad</FieldLabel>
                    <Input
                        id="profitability"
                        type="number"
                        step="1"
                        placeholder="0"
                        className="bg-background"
                        value={projectData.profitability}
                        onChange={(e) => setProjectData({ ...projectData, profitability: e.target.value })}
                        focusColor={company?.color}
                    />
                    {errors.profitability && <FieldError>{errors.profitability}</FieldError>}
                </Field>

                <Field className="col-span-12">
                    <FieldLabel htmlFor="coverImage">Imagen de portada</FieldLabel>
                    <Input
                        id="coverImage"
                        type="file"
                        accept="image/png,image/jpg,image/jpeg"
                        className="pt-2"
                        onChange={(e) => setCoverImage(e.target.files?.[0] ?? null)}
                    />
                    <FieldDescription>PNG, JPG o JPEG. Máximo 2 MB.</FieldDescription>
                    {errors.coverImage && <FieldError>{errors.coverImage}</FieldError>}
                </Field>

                <div className="col-span-12 flex justify-end">
                    <Button type="submit" disabled={loading} focusColor={company?.color} className="w-max flex items-center gap-2">
                        {loading ? (
                            <>
                                <Loader2 className="animate-spin" />
                                <span>Creando proyecto</span>
                            </>
                        ) : (
                            "Crear proyecto"
                        )}
                    </Button>
                </div>
            </FieldGroup>
        </form>
    )
}
