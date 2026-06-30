import type { RequestHandler } from "express";

import { asyncHandler } from "../../utils/asyncHandler";
import { getDashboardMetrics } from "./dashboard.service";

export const getDashboardController: RequestHandler = asyncHandler(
  async (_req, res) => {
    const dashboard = await getDashboardMetrics();

    res.json({ dashboard });
  },
);
