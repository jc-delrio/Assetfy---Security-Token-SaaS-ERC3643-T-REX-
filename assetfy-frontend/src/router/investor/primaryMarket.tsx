import type { RouteObject } from "react-router-dom";
import IndexPage from "../../modules/investors/primary-market/pages/IndexPage";

export const primaryMarketRoutes: RouteObject[] = [
    {
        path: "/primary-market",
        element: <IndexPage />,
    }
];