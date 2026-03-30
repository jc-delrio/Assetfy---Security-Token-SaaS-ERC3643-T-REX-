import type { RouteObject } from "react-router-dom";
import ProtectedRoute from "../guards/protected-route";
import IndexPage from "@/modules/investors/pages/IndexPage";

export const investorRoutes: RouteObject[] = [
    {
        element: <ProtectedRoute allowedRoles={["company"]} />,
        children: [
            {
                path: "/investors",
                element: <IndexPage />,
            },
        ]
    }
];