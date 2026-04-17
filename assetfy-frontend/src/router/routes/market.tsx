import type { RouteObject } from "react-router-dom";
import PublicRoute from "../guards/public-route";
import IndexPage from "@/modules/market/pages/IndexPage";
import RegisterPage from "@/modules/market/pages/RegisterPage";
import LoginPage from "@/modules/market/pages/LoginPage";

export const marketRoutes: RouteObject[] = [
    {
        path: "/company/:portal",
        element: <IndexPage />
    },
    {
        element: <PublicRoute />,
        children: [
            { path: "/company/:portal/login", element: <LoginPage /> },
            { path: "/company/:portal/register", element: <RegisterPage /> },
        ]
    }
];