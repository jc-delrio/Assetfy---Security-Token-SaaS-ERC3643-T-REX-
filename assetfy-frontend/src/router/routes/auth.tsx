import type { RouteObject } from "react-router-dom";
import PublicRoute from "../guards/public-route";
import SignupPage from "@/modules/auth/pages/SignupPage";
import LoginPage from "@/modules/auth/pages/LoginPage";

export const authRoutes: RouteObject[] = [
    {
        element: <PublicRoute />,
        children: [
            { path: "/", element: <LoginPage /> },
            { path: "/register", element: <SignupPage /> },
        ]
    }
];