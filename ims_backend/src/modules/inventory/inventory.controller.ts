import type { RequestHandler } from "express";

import { asyncHandler } from "../../utils/asyncHandler";
import { listInventoryBalances } from "./inventory.service";

export const listInventoryController: RequestHandler = asyncHandler(
  async (req, res) => {
    const inventory = await listInventoryBalances(req.query);

    res.json({ inventory });
  },
);
