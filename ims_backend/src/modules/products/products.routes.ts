import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate";
import { authorizeRoles } from "../../middlewares/authorizeRoles";
import { validateRequest } from "../../middlewares/validateRequest";
import {
  createProductController,
  deactivateProductController,
  getProductController,
  listProductsController,
  updateProductController,
} from "./products.controller";
import {
  createProductSchema,
  productIdParamSchema,
  updateProductSchema,
} from "./products.schemas";

export const productsRouter = Router();

productsRouter.use(authenticate);

productsRouter.get(
  "/",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  listProductsController,
);
productsRouter.get(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  validateRequest(productIdParamSchema),
  getProductController,
);
productsRouter.post(
  "/",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(createProductSchema),
  createProductController,
);
productsRouter.patch(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(updateProductSchema),
  updateProductController,
);
productsRouter.delete(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(productIdParamSchema),
  deactivateProductController,
);
