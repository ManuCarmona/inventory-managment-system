import type { RequestHandler } from "express";

import { asyncHandler } from "../../utils/asyncHandler";
import { HttpError } from "../../utils/httpError";
import { login } from "./auth.service";

export const loginController: RequestHandler = asyncHandler(async (req, res) => {
  const authResponse = await login(req.body);

  res.json(authResponse);
});

export const meController: RequestHandler = (req, res) => {
  if (!req.user) {
    throw new HttpError(401, "Authentication token is required");
  }

  res.json({
    user: req.user,
  });
};
