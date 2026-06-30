import type { RequestHandler } from "express";

import { HttpError } from "../utils/httpError";

export const authorizeRoles =
  (...allowedRoles: string[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) {
      next(new HttpError(401, "Authentication token is required"));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new HttpError(403, "You do not have permission to access this resource"));
      return;
    }

    next();
  };
