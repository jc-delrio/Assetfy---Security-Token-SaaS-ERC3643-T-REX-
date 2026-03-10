import type { RouteObject } from "react-router-dom";
import IndexPage from "../../modules/investors/portfolio/pages/IndexPage";

export const portfolioRoutes: RouteObject[] = [
    {
        path: "/portfolio",
        element: <IndexPage />,
    }
];