import { useAuth } from "@/context/auth-context";
import { Navigate, Outlet } from "react-router-dom";

type Props = {
    allowedRoles: ("admin" | "investor")[];
};

export default function ProtectedRoute({ allowedRoles }: Props) {
    const { role } = useAuth();

    if (!allowedRoles.includes(role)) {
        return <Navigate to="/not-authorized" replace />;
    }

    return <Outlet />;
}