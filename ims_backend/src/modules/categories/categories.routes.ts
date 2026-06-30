import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate";
import { authorizeRoles } from "../../middlewares/authorizeRoles";
import { validateRequest } from "../../middlewares/validateRequest";
import {
  createCategoryController,
  deactivateCategoryController,
  getCategoryController,
  listCategoriesController,
  updateCategoryController,
} from "./categories.controller";
import {
  categoryIdParamSchema,
  createCategorySchema,
  updateCategorySchema,
} from "./categories.schemas";

export const categoriesRouter = Router();

categoriesRouter.use(authenticate);

categoriesRouter.get(
  "/",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  listCategoriesController,
);
categoriesRouter.get(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER", "OPERATOR"),
  validateRequest(categoryIdParamSchema),
  getCategoryController,
);
categoriesRouter.post(
  "/",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(createCategorySchema),
  createCategoryController,
);
categoriesRouter.patch(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(updateCategorySchema),
  updateCategoryController,
);
categoriesRouter.delete(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(categoryIdParamSchema),
  deactivateCategoryController,
);
