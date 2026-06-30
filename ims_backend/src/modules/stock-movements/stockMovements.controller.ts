import type { RequestHandler } from "express";

import { asyncHandler } from "../../utils/asyncHandler";
import { HttpError } from "../../utils/httpError";
import {
  createStockMovement,
  getStockMovementById,
  listStockMovements,
} from "./stockMovements.service";

export const listStockMovementsController: RequestHandler = asyncHandler(
  async (req, res) => {
    const stockMovements = await listStockMovements(req.query);

    res.json({ stockMovements });
  },
);

export const getStockMovementController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const stockMovement = await getStockMovementById(id);

    res.json({ stockMovement });
  },
);

export const createStockMovementController: RequestHandler = asyncHandler(
  async (req, res) => {
    if (!req.user) {
      throw new HttpError(401, "Authentication token is required");
    }

    const stockMovement = await createStockMovement(req.user.id, req.body);

    res.status(201).json({ stockMovement });
  },
);
