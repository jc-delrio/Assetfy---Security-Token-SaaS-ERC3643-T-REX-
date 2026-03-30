import { useAuth } from "@/context/auth-context";
import { Navigate, Outlet } from "react-router-dom";

export default function PublicRoute() {
    const { user, loading } = useAuth();

    if (loading) return null;
    if (user) return <Navigate to="/projects" replace />;

    return <Outlet />;
}