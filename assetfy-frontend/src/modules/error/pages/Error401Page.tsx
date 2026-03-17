import { Link } from "react-router-dom";

export default function Error401Page() {
    return (
        <div className="w-full h-screen flex flex-col gap-2 items-center justify-center text-sm text-neutral-500">
            <p>No autorizado</p>
            <Link to={"/projects"}>
                <p className="underline">Volver</p>
            </Link>
        </div>
    )
}