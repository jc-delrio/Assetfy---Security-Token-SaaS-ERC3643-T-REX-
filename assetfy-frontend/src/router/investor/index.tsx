import type { RouteObject } from "react-router-dom";
import { portfolioRoutes } from "./portfolio";
import { primaryMarketRoutes } from "./primaryMarket";

export const investorRroutes: RouteObject[] = [
    ...primaryMarketRoutes,
    ...portfolioRoutes
];