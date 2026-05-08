import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function NotFoundPage() {
    const navigate = useNavigate();

    return (
        <div className="w-full h-screen flex flex-col items-center justify-center gap-4">
            <div className="flex flex-col items-center gap-1">
                <p className="text-6xl font-bold text-neutral-200">404</p>
                <p className="text-lg font-medium">Página no encontrada</p>
                <p className="text-sm text-neutral-500">La página que buscas no existe o no está disponible.</p>
            </div>
            <Button variant="outline" onClick={() => navigate("/")}>
                Volver al inicio
            </Button>
        </div>
    )
}
