import type { RequestHandler } from "express";

import { asyncHandler } from "../../utils/asyncHandler";
import {
  createBatch,
  deactivateBatch,
  getBatchById,
  listBatches,
  updateBatch,
} from "./batches.service";

export const listBatchesController: RequestHandler = asyncHandler(
  async (req, res) => {
    const batches = await listBatches(req.query);

    res.json({ batches });
  },
);

export const getBatchController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const batch = await getBatchById(id);

    res.json({ batch });
  },
);

export const createBatchController: RequestHandler = asyncHandler(
  async (req, res) => {
    const batch = await createBatch(req.body);

    res.status(201).json({ batch });
  },
);

export const updateBatchController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const batch = await updateBatch(id, req.body);

    res.json({ batch });
  },
);

export const deactivateBatchController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const batch = await deactivateBatch(id);

    res.json({ batch });
  },
);
