import type { RouteObject } from "react-router-dom";
import { authRoutes } from "./auth";
import { profileRoutes } from "./profile";
import { projectRoutes } from "./projects";
import { investorRoutes } from "./investors";
import { marketRoutes } from './market';

export const adminRroutes: RouteObject[] = [
    ...authRoutes,
    ...profileRoutes,
    ...projectRoutes,
    ...investorRoutes,
    ...marketRoutes,
];