import { Navigate, type RouteObject } from "react-router-dom";
import { authRoutes } from "./auth";
import { profileRoutes } from "./profile";
import { projectRoutes } from "./projects";
import { investorRoutes } from "./investors";
import { marketRoutes } from './market';
import { portfolioRoutes } from "./portfolio";
import { errorRoutes } from "./errors";

export const routes: RouteObject[] = [
  ...errorRoutes,
  ...authRoutes,
  ...profileRoutes,
  ...projectRoutes,
  ...investorRoutes,
  ...marketRoutes,
  ...portfolioRoutes,
  { path: "*", element: <Navigate to="/not-found" replace /> }
];