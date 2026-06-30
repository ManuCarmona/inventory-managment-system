import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate";
import { authorizeRoles } from "../../middlewares/authorizeRoles";
import { validateRequest } from "../../middlewares/validateRequest";
import {
  createStockMovementController,
  getStockMovementController,
  listStockMovementsController,
} from "./stockMovements.controller";
import {
  createStockMovementSchema,
  listStockMovementsSchema,
  stockMovementIdParamSchema,
} from "./stockMovements.schemas";

export const stockMovementsRouter = Router();

stockMovementsRouter.use(authenticate);

stockMovementsRouter.get(
  "/",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  validateRequest(listStockMovementsSchema),
  listStockMovementsController,
);
stockMovementsRouter.get(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  validateRequest(stockMovementIdParamSchema),
  getStockMovementController,
);
stockMovementsRouter.post(
  "/",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  validateRequest(createStockMovementSchema),
  createStockMovementController,
);
