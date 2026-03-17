import type { RouteObject } from "react-router-dom";
import ProtectedRoute from "./protected-route";
import IndexPage from "@/modules/projects/pages/IndexPage";
import DistributionPage from "@/modules/projects/pages/DistributionPage";
import CreatePage from "@/modules/projects/pages/CreatePage";
import DetailsPage from "@/modules/projects/pages/DetailsPage";

export const projectRoutes: RouteObject[] = [
    {
        path: "/projects",
        element: <IndexPage />,
    },
    {
        path: "/projects/id/",
        element: <DetailsPage />,
    },
    {
        element: <ProtectedRoute allowedRoles={["admin"]} />,
        children: [
            {
                path: "/projects/create",
                element: <CreatePage />,
            },
            {
                path: "/projects/id/distribution",
                element: <DistributionPage />,
            },
        ]
    }
];