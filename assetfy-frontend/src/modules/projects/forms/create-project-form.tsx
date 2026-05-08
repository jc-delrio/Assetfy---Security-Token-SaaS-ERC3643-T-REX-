import { useState } from "react"
import { useNavigate } from 'react-router-dom';
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Field,
    FieldGroup,
    FieldLabel,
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
import { registerAsset } from "@/services/contracts.service";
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

    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleCreateProject = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const companyID = await supabase.auth.getUser().then((res) => { return res.data.user?.id });

        if (!companyID) {
            console.error("No se ha encontrado el companyID");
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
        setLoading(false);
        if (!result) {
            toast.error("Error al crear el proyecto");
        } else {
            toast.success("Proyecto creado con éxito");
            await refreshProjects();
            navigate("/projects");
        }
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
                </Field>

                <Field className="md:col-span-6 col-span-12">
                    <FieldLabel htmlFor="profitability">Rentabilidad</FieldLabel>
                    <Input
                        id="profitability"
                        type="number"
                        placeholder="0,00"
                        className="bg-background"
                        value={projectData.profitability}
                        onChange={(e) => setProjectData({ ...projectData, profitability: e.target.value })}
                        focusColor={company?.color}
                    />
                </Field>

                <div className="col-span-12 flex justify-end">
                    <Button type="submit" focusColor={company?.color} className="w-max flex items-center gap-2">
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
