import type { RouteObject } from "react-router-dom";
import ProtectedRoute from "./protected-route";
import IndexPage from "@/modules/investors/pages/IndexPage";

export const investorRoutes: RouteObject[] = [
    {
        element: <ProtectedRoute allowedRoles={["admin"]} />,
        children: [
            {
                path: "/investors",
                element: <IndexPage />,
            },
        ]
    }
];