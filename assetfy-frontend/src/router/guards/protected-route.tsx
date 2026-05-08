import { useUser } from "@/hooks/useUser";
import { Navigate, Outlet } from "react-router-dom";

type Props = {
    allowedRoles?: ("company" | "investor")[];
};

export default function ProtectedRoute({ allowedRoles }: Props) {
    const { user, role, loading } = useUser();

    if (loading) return null;
    if (!user) return <Navigate to="/" replace />;
    if (allowedRoles && (!role || !allowedRoles.includes(role))) return <Navigate to="/not-authorized" replace />;

    return <Outlet />;
}
