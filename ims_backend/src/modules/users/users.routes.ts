import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate";
import { authorizeRoles } from "../../middlewares/authorizeRoles";
import { validateRequest } from "../../middlewares/validateRequest";
import {
  createUserController,
  deactivateUserController,
  getUserController,
  listUsersController,
  updateUserController,
} from "./users.controller";
import {
  createUserSchema,
  updateUserSchema,
  userIdParamSchema,
} from "./users.schemas";

export const usersRouter = Router();

usersRouter.use(authenticate);

usersRouter.get("/", authorizeRoles("ADMIN", "MANAGER"), listUsersController);
usersRouter.get(
  "/:id",
  authorizeRoles("ADMIN", "MANAGER"),
  validateRequest(userIdParamSchema),
  getUserController,
);
usersRouter.post(
  "/",
  authorizeRoles("ADMIN"),
  validateRequest(createUserSchema),
  createUserController,
);
usersRouter.patch(
  "/:id",
  authorizeRoles("ADMIN"),
  validateRequest(updateUserSchema),
  updateUserController,
);
usersRouter.delete(
  "/:id",
  authorizeRoles("ADMIN"),
  validateRequest(userIdParamSchema),
  deactivateUserController,
);
