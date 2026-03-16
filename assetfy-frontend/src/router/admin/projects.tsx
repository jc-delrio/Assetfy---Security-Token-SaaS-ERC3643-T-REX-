import type { RouteObject } from "react-router-dom";
import IndexPage from "@/modules/admin/projects/pages/IndexPage";
import DistributionPage from "@/modules/admin/projects/pages/DistributionPage";
import CreatePage from "@/modules/admin/projects/pages/CreatePage";
import DetailsPage from "@/modules/admin/projects/pages/DetailsPage";

export const projectRoutes: RouteObject[] = [
    {
        path: "/projects",
        element: <IndexPage />,
    },
    {
        path: "/projects/create",
        element: <CreatePage />,
    },
    {
        path: "/projects/id/",
        element: <DetailsPage />,
    },
    {
        path: "/projects/id/distribution",
        element: <DistributionPage />,
    }
];