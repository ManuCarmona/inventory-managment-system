import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate";
import { authorizeRoles } from "../../middlewares/authorizeRoles";
import { validateRequest } from "../../middlewares/validateRequest";
import { listInventoryController } from "./inventory.controller";
import { listInventorySchema } from "./inventory.schemas";

export const inventoryRouter = Router();

inventoryRouter.use(authenticate);

inventoryRouter.get(
  "/",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  validateRequest(listInventorySchema),
  listInventoryController,
);
