import type { RouteObject } from "react-router-dom";
import SignupPage from "../../modules/admin/auth/pages/SignupPage";
import LoginPage from "../../modules/admin/auth/pages/LoginPage";

export const authRoutes: RouteObject[] = [
    {
        path: "/register",
        element: <SignupPage />,
    },
    {
        path: "/login",
        element: <LoginPage />,
    }
];