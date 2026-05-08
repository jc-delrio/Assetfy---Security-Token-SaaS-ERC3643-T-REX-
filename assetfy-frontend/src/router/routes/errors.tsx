import type { RouteObject } from "react-router-dom";
import NotFoundPage from "@/modules/error/pages/NotFoundPage";
import NotAuthorizedPage from "@/modules/error/pages/NotAuthorizedPage";

export const errorRoutes: RouteObject[] = [
    {
        path: "/not-found",
        element: <NotFoundPage />
    },
    {
        path: "/not-authorized",
        element: <NotAuthorizedPage />
    },
];
