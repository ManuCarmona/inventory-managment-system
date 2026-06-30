import type { RequestHandler } from "express";

import { asyncHandler } from "../../utils/asyncHandler";
import {
  createUser,
  deactivateUser,
  getUserById,
  listUsers,
  updateUser,
} from "./users.service";

export const listUsersController: RequestHandler = asyncHandler(
  async (_req, res) => {
    const users = await listUsers();

    res.json({ users });
  },
);

export const getUserController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const user = await getUserById(id);

    res.json({ user });
  },
);

export const createUserController: RequestHandler = asyncHandler(
  async (req, res) => {
    const user = await createUser(req.body);

    res.status(201).json({ user });
  },
);

export const updateUserController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const user = await updateUser(id, req.body);

    res.json({ user });
  },
);

export const deactivateUserController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const user = await deactivateUser(id);

    res.json({ user });
  },
);
