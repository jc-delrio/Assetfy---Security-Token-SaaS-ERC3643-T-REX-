import type { RouteObject } from "react-router-dom";
import ProtectedRoute from "../guards/protected-route";
import IndexPage from "@/modules/portfolio/pages/IndexPage";

export const portfolioRoutes: RouteObject[] = [
    {
        element: <ProtectedRoute allowedRoles={["investor"]} />,
        children: [
            { path: "/portfolio", element: <IndexPage /> },
        ]
    },
];
