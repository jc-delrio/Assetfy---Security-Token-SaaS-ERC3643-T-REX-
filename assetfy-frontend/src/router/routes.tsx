import type { RouteObject } from "react-router-dom";
import { adminRroutes } from "./admin";
import { investorRroutes } from "./investor";

export const routes: RouteObject[] = [
  ...adminRroutes,
  ...investorRroutes
];