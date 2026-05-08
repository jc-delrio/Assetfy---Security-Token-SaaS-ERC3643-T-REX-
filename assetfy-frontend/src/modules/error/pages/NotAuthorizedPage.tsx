import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function NotAuthorizedPage() {
    const navigate = useNavigate();

    return (
        <div className="w-full h-screen flex flex-col items-center justify-center gap-4">
            <div className="flex flex-col items-center gap-1">
                <p className="text-6xl font-bold text-neutral-200">401</p>
                <p className="text-lg font-medium">Acceso no autorizado</p>
                <p className="text-sm text-neutral-500">No tienes permisos para acceder a esta página.</p>
            </div>
            <Button variant="outline" onClick={() => navigate("/")}>
                Volver al inicio
            </Button>
        </div>
    )
}
