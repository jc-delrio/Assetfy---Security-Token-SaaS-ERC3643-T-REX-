import IndexPage from "@/modules/market/pages/IndexPage";
import type { RouteObject } from "react-router-dom";

export const marketRoutes: RouteObject[] = [
    {
        path: "/company",
        element: <IndexPage />,
    }
];