import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate";
import { validateRequest } from "../../middlewares/validateRequest";
import { loginController, meController } from "./auth.controller";
import { loginSchema } from "./auth.schemas";

export const authRouter = Router();

authRouter.post("/login", validateRequest(loginSchema), loginController);
authRouter.get("/me", authenticate, meController);
