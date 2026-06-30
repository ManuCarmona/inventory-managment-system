import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

import { env } from "../../config/env";
import { prisma } from "../../config/prisma";
import { HttpError } from "../../utils/httpError";
import type { LoginInput } from "./auth.schemas";
import type { AuthenticatedUser } from "./auth.types";

type AuthResponse = {
  token: string;
  user: AuthenticatedUser;
};

export async function login(input: LoginInput): Promise<AuthResponse> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: { role: true },
  });

  if (!user) {
    throw new HttpError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new HttpError(403, "User is inactive");
  }

  const passwordMatches = await bcrypt.compare(
    input.password,
    user.passwordHash,
  );

  if (!passwordMatches) {
    throw new HttpError(401, "Invalid email or password");
  }

  const authUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role.name,
  };

  const signOptions: SignOptions = {
    subject: authUser.id,
    expiresIn: env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  };

  const token = jwt.sign(
    {
      role: authUser.role,
    },
    env.JWT_SECRET,
    signOptions,
  );

  return {
    token,
    user: authUser,
  };
}
