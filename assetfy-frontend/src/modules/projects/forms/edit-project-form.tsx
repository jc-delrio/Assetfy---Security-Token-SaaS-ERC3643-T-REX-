import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Field,
    FieldGroup,
    FieldLabel,
    FieldDescription,
    FieldError,
} from "@/components/ui/field";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { updateAsset } from "@/services/supabase.service";
import { useUser } from "@/hooks/useUser";
import { useProjects } from "@/hooks/useProjects";
import type { Project } from "@/types/project";

const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpg", "image/jpeg"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB

type EditProjectFormProps = React.ComponentProps<"form"> & {
    project: Project;
};

export function EditProjectForm({
    className,
    project,
    ...props
}: EditProjectFormProps) {
    const { company } = useUser();
    const { refreshProjects } = useProjects();
    const navigate = useNavigate();

    const [name, setName] = useState(project.name);
    const [description, setDescription] = useState(project.description || "");
    const [coverImage, setCoverImage] = useState<File | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!name.trim()) {
            newErrors.name = "El nombre es obligatorio";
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

        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/assets/cover-image`, {
            method: "POST",
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || "Error al subir la imagen");
        }
    };

    const handleEditProject = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);

        try {
            const hasNameChanged = name.trim() !== project.name;
            const hasDescriptionChanged = description !== (project.description || "");
            const fieldsToUpdate: { name?: string; description?: string } = {};

            if (hasNameChanged) fieldsToUpdate.name = name.trim();
            if (hasDescriptionChanged) fieldsToUpdate.description = description;

            if (Object.keys(fieldsToUpdate).length > 0) {
                await updateAsset(project.id, fieldsToUpdate);
            }

            if (coverImage) {
                await uploadCoverImage(project.id, coverImage);
            }

            await refreshProjects();
            toast.success("Proyecto actualizado con éxito");
            navigate(`/projects/${project.id}`);
        } catch (error) {
            console.error("Error al actualizar el proyecto:", error);
            toast.error("Error al actualizar el proyecto");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className={cn("flex flex-col gap-6", className)} {...props} onSubmit={handleEditProject}>
            <FieldGroup className="grid grid-cols-12 gap-6">
                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="type">Tipo</FieldLabel>
                    <Select value={project.type} disabled>
                        <SelectTrigger id="type" className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectItem value="document">Documento</SelectItem>
                                <SelectItem value="realState">Inmobiliario</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="region">Región</FieldLabel>
                    <Select value={project.region} disabled>
                        <SelectTrigger id="region" className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectItem value="spain">España</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </Field>

                <Field className="col-span-12">
                    <FieldLabel htmlFor="projectName">Nombre</FieldLabel>
                    <Input
                        id="projectName"
                        type="text"
                        placeholder="Ej: Edificio Norte, Factura 2026..."
                        className="bg-background"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        focusColor={company?.color}
                    />
                    {errors.name && <FieldError>{errors.name}</FieldError>}
                </Field>

                <Field className="col-span-12">
                    <FieldLabel htmlFor="projectDescription">Descripción</FieldLabel>
                    <Textarea
                        id="projectDescription"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="tokenSymbol">Símbolo</FieldLabel>
                    <Input
                        id="tokenSymbol"
                        type="text"
                        className="bg-background"
                        value={project.symbol}
                        disabled
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="profitability">Rentabilidad</FieldLabel>
                    <Input
                        id="profitability"
                        type="number"
                        className="bg-background"
                        value={project.profitability}
                        disabled
                        focusColor={company?.color}
                    />
                </Field>

                <Field className="col-span-12">
                    <FieldLabel htmlFor="coverImage">Imagen de portada</FieldLabel>
                    {project.cover_image && !coverImage && (
                        <div className="w-full h-40 rounded overflow-hidden">
                            <img
                                src={project.cover_image}
                                alt={project.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}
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
                                <span>Guardando cambios</span>
                            </>
                        ) : (
                            "Guardar cambios"
                        )}
                    </Button>
                </div>
            </FieldGroup>
        </form>
    );
}
