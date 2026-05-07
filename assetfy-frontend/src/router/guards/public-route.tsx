import { Navigate, Outlet } from "react-router-dom";
import { useUser } from "@/hooks/useUser";

export default function PublicRoute() {
    const { user, loading } = useUser();

    if (loading) return null;
    if (user) return <Navigate to="/projects" replace />;

    return <Outlet />;
}