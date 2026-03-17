import { Link } from "react-router-dom";

export default function Error404Page() {
    return (
        <div className="w-full h-screen flex flex-col gap-2 items-center justify-center text-sm text-neutral-500">
            <p>Página no encontrada</p>
            <Link to={"/projects"}>
                <p className="underline">Volver</p>
            </Link>
        </div>
    )
}