import type { RouteObject } from "react-router-dom";
import IndexPage from "../../modules/admin/investors/pages/IndexPage";

export const investorRoutes: RouteObject[] = [
    {
        path: "/investors",
        element: <IndexPage />,
    }
];