import type { RouteObject } from "react-router-dom";
import ProtectedRoute from "../guards/protected-route";
import IndexPage from "@/modules/profile/pages/IndexPage";

export const profileRoutes: RouteObject[] = [
    {
        element: <ProtectedRoute />,
        children: [
            { path: "/profile", element: <IndexPage /> },
        ]
    },
];