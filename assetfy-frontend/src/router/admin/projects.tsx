import type { RouteObject } from "react-router-dom";
import IndexPage from "../../modules/admin/projects/pages/IndexPage";

export const projectRoutes: RouteObject[] = [
    {
        path: "/projects",
        element: <IndexPage />,
    }
];