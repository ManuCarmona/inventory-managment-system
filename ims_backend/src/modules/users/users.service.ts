import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";

import { prisma } from "../../config/prisma";
import { HttpError } from "../../utils/httpError";
import type { CreateUserInput, UpdateUserInput } from "./users.schemas";

const userSelect = {
  id: true,
  name: true,
  email: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  role: {
    select: {
      id: true,
      name: true,
      description: true,
    },
  },
};

export async function listUsers() {
  return prisma.user.findMany({
    select: userSelect,
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: userSelect,
  });

  if (!user) {
    throw new HttpError(404, "User not found");
  }

  return user;
}

export async function createUser(input: CreateUserInput) {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existingUser) {
    throw new HttpError(409, "Email is already in use");
  }

  const role = await prisma.role.findUnique({
    where: { name: input.role },
  });

  if (!role) {
    throw new HttpError(400, "Role does not exist");
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      roleId: role.id,
    },
    select: userSelect,
  });
}

export async function updateUser(id: string, input: UpdateUserInput) {
  await getUserById(id);

  const role = input.role
    ? await prisma.role.findUnique({
        where: { name: input.role },
      })
    : null;

  if (input.role && !role) {
    throw new HttpError(400, "Role does not exist");
  }

  const data: Prisma.UserUpdateInput = {};

  if (input.name !== undefined) {
    data.name = input.name;
  }

  if (input.isActive !== undefined) {
    data.isActive = input.isActive;
  }

  if (role) {
    data.role = {
      connect: {
        id: role.id,
      },
    };
  }

  return prisma.user.update({
    where: { id },
    data,
    select: userSelect,
  });
}

export async function deactivateUser(id: string) {
  await getUserById(id);

  return prisma.user.update({
    where: { id },
    data: {
      isActive: false,
    },
    select: userSelect,
  });
}
