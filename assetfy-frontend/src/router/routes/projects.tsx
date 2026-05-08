import type { RouteObject } from "react-router-dom";
import ProtectedRoute from "../guards/protected-route";
import IndexPage from "@/modules/projects/pages/IndexPage";
import DistributionPage from "@/modules/projects/pages/DistributionPage";
import CreatePage from "@/modules/projects/pages/CreatePage";
import DetailsPage from "@/modules/projects/pages/DetailsPage";

export const projectRoutes: RouteObject[] = [
    {
        element: <ProtectedRoute allowedRoles={["company", "investor"]} />,
        children: [
            { path: "/projects", element: <IndexPage /> },
            { path: "/projects/create", element: <CreatePage /> },
            { path: "/projects/:id", element: <DetailsPage /> },
            { path: "/projects/:id/distribution", element: <DistributionPage /> },
        ]
    },
];
