import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate";
import { authorizeRoles } from "../../middlewares/authorizeRoles";
import { getDashboardController } from "./dashboard.controller";

export const dashboardRouter = Router();

dashboardRouter.use(authenticate);

dashboardRouter.get(
  "/",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  getDashboardController,
);
