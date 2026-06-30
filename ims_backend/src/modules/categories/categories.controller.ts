import type { RequestHandler } from "express";

import { asyncHandler } from "../../utils/asyncHandler";
import {
  createCategory,
  deactivateCategory,
  getCategoryById,
  listCategories,
  updateCategory,
} from "./categories.service";

export const listCategoriesController: RequestHandler = asyncHandler(
  async (_req, res) => {
    const categories = await listCategories();

    res.json({ categories });
  },
);

export const getCategoryController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const category = await getCategoryById(id);

    res.json({ category });
  },
);

export const createCategoryController: RequestHandler = asyncHandler(
  async (req, res) => {
    const category = await createCategory(req.body);

    res.status(201).json({ category });
  },
);

export const updateCategoryController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const category = await updateCategory(id, req.body);

    res.json({ category });
  },
);

export const deactivateCategoryController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const category = await deactivateCategory(id);

    res.json({ category });
  },
);
