import type { RouteObject } from "react-router-dom";
import SignupPage from "@/modules/auth/pages/SignupPage";
import LoginPage from "@/modules/auth/pages/LoginPage";

export const authRoutes: RouteObject[] = [
    {
        path: "/",
        element: <LoginPage />,
    },
    {
        path: "/register",
        element: <SignupPage />,
    }
];