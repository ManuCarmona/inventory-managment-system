import jwt from "jsonwebtoken";

import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { HttpError } from "../utils/httpError";

export const authenticate = asyncHandler(async (req, _res, next) => {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader?.startsWith("Bearer ")) {
    throw new HttpError(401, "Authentication token is required");
  }

  const token = authorizationHeader.split(" ")[1];

  if (!token) {
    throw new HttpError(401, "Authentication token is required");
  }

  const payload = jwt.verify(token, env.JWT_SECRET);

  if (typeof payload === "string" || typeof payload.sub !== "string") {
    throw new HttpError(401, "Invalid authentication token");
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: { role: true },
  });

  if (!user || !user.isActive) {
    throw new HttpError(401, "Invalid authentication token");
  }

  req.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role.name,
  };

  next();
});
