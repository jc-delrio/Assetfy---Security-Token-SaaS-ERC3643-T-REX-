import type { RouteObject } from "react-router-dom";
import IndexPage from "../../modules/admin/profile/pages/IndexPage";

export const profileRoutes: RouteObject[] = [
    {
        path: "/mi-cuenta",
        element: <IndexPage />
    },
];