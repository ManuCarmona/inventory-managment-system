import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate";
import { authorizeRoles } from "../../middlewares/authorizeRoles";
import { validateRequest } from "../../middlewares/validateRequest";
import {
  createBatchController,
  deactivateBatchController,
  getBatchController,
  listBatchesController,
  updateBatchController,
} from "./batches.controller";
import {
  batchIdParamSchema,
  createBatchSchema,
  listBatchesSchema,
  updateBatchSchema,
} from "./batches.schemas";

export const batchesRouter = Router();

batchesRouter.use(authenticate);

batchesRouter.get(
  "/",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  validateRequest(listBatchesSchema),
  listBatchesController,
);
batchesRouter.get(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  validateRequest(batchIdParamSchema),
  getBatchController,
);
batchesRouter.post(
  "/",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(createBatchSchema),
  createBatchController,
);
batchesRouter.patch(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(updateBatchSchema),
  updateBatchController,
);
batchesRouter.delete(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(batchIdParamSchema),
  deactivateBatchController,
);
