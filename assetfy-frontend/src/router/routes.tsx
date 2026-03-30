import { Navigate, type RouteObject } from "react-router-dom";
import { authRoutes } from "./routes/auth";
import { profileRoutes } from "./routes/profile";
import { projectRoutes } from "./routes/projects";
import { investorRoutes } from "./routes/investors";
import { marketRoutes } from './routes/market';
import { portfolioRoutes } from "./routes/portfolio";
import { errorRoutes } from "./routes/errors";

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