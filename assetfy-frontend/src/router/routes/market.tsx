import { Outlet, type RouteObject } from "react-router-dom";
import PublicRoute from "../guards/public-route";
import IndexPage from "@/modules/market/pages/IndexPage";
import RegisterPage from "@/modules/market/pages/RegisterPage";
import LoginPage from "@/modules/market/pages/LoginPage";
import { PortalProvider } from "@/context/portal-context";

export const marketRoutes: RouteObject[] = [
    {
        path: "/company/:portal",
        element: (
            <PortalProvider>
                <Outlet />
            </PortalProvider>
        ),
        children: [
            { index: true, element: <IndexPage /> },
            {
                element: <PublicRoute />,
                children: [
                    { path: "login", element: <LoginPage /> },
                    { path: "register", element: <RegisterPage /> },
                ]
            }
        ]
    },
];