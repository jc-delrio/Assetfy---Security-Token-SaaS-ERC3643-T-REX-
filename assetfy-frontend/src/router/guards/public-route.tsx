import { Navigate, Outlet } from "react-router-dom";
import { useUser } from "@/hooks/useUser";

export default function PublicRoute() {
    const { user, role, loading } = useUser();

    if (loading) return null;
    if (!user) return <Outlet />;

    if (role === "investor") return <Navigate to="/portfolio" replace />;
    return <Navigate to="/projects" replace />;
}