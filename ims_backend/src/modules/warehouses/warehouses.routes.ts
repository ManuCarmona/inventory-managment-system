import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate";
import { authorizeRoles } from "../../middlewares/authorizeRoles";
import { validateRequest } from "../../middlewares/validateRequest";
import {
  createWarehouseController,
  deactivateWarehouseController,
  getWarehouseController,
  listWarehousesController,
  updateWarehouseController,
} from "./warehouses.controller";
import {
  createWarehouseSchema,
  updateWarehouseSchema,
  warehouseIdParamSchema,
} from "./warehouses.schemas";

export const warehousesRouter = Router();

warehousesRouter.use(authenticate);

warehousesRouter.get(
  "/",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  listWarehousesController,
);
warehousesRouter.get(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  validateRequest(warehouseIdParamSchema),
  getWarehouseController,
);
warehousesRouter.post(
  "/",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(createWarehouseSchema),
  createWarehouseController,
);
warehousesRouter.patch(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(updateWarehouseSchema),
  updateWarehouseController,
);
warehousesRouter.delete(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(warehouseIdParamSchema),
  deactivateWarehouseController,
);
