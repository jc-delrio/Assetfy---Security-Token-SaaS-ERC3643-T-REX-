import type { RouteObject } from "react-router-dom";
import IndexPage from "@/modules/profile/pages/IndexPage";

export const profileRoutes: RouteObject[] = [
    {
        path: "/profile",
        element: <IndexPage />
    },
];