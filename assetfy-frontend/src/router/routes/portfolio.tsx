import type { RouteObject } from "react-router-dom";
import ProtectedRoute from "../guards/protected-route";
import IndexPage from "@/modules/portfolio/pages/IndexPage";

export const portfolioRoutes: RouteObject[] = [
    {
        element: <ProtectedRoute />,
        children: [
            { path: "/portfolio", element: <IndexPage /> },
        ]
    },
];