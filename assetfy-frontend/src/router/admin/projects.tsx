import type { RouteObject } from "react-router-dom";
import IndexPage from "@/modules/admin/projects/pages/IndexPage";
import DistributionPage from "@/modules/admin/projects/pages/DistributionPage";

export const projectRoutes: RouteObject[] = [
    {
        path: "/projects",
        element: <IndexPage />,
    },
    {
        path: "/projects/id/distribution",
        element: <DistributionPage />,
    }
];