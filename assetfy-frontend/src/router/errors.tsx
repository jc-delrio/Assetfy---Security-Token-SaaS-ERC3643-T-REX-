import type { RouteObject } from "react-router-dom";
import Error404Page from "@/modules/error/pages/Error404Page";
import Error401Page from "@/modules/error/pages/Error401Page";

export const errorRoutes: RouteObject[] = [
    {
        path: "/not-found",
        element: <Error404Page />
    },
    {
        path: "/not-authorized",
        element: <Error401Page />
    },
];