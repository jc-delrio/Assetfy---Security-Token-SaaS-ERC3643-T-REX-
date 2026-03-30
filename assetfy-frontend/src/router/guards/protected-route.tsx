import { useAuth } from "@/context/auth-context";
import { Navigate, Outlet } from "react-router-dom";

type Props = {
    allowedRoles?: ("company" | "investor")[];
};

export default function ProtectedRoute({ allowedRoles }: Props) {
    const { user, role, loading } = useAuth();

    if (loading) return null;
    if (!user) return <Navigate to="/" replace />;
    if (allowedRoles && (!role || !allowedRoles.includes(role))) return <Navigate to="/401" replace />;

    return <Outlet />;
}