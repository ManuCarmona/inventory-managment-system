import type { RequestHandler } from "express";

import { asyncHandler } from "../../utils/asyncHandler";
import {
  createWarehouse,
  deactivateWarehouse,
  getWarehouseById,
  listWarehouses,
  updateWarehouse,
} from "./warehouses.service";

export const listWarehousesController: RequestHandler = asyncHandler(
  async (_req, res) => {
    const warehouses = await listWarehouses();

    res.json({ warehouses });
  },
);

export const getWarehouseController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const warehouse = await getWarehouseById(id);

    res.json({ warehouse });
  },
);

export const createWarehouseController: RequestHandler = asyncHandler(
  async (req, res) => {
    const warehouse = await createWarehouse(req.body);

    res.status(201).json({ warehouse });
  },
);

export const updateWarehouseController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const warehouse = await updateWarehouse(id, req.body);

    res.json({ warehouse });
  },
);

export const deactivateWarehouseController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const warehouse = await deactivateWarehouse(id);

    res.json({ warehouse });
  },
);
