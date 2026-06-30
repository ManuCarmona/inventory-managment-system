import type { RequestHandler } from "express";

import { asyncHandler } from "../../utils/asyncHandler";
import {
  createProduct,
  deactivateProduct,
  getProductById,
  listProducts,
  updateProduct,
} from "./products.service";

export const listProductsController: RequestHandler = asyncHandler(
  async (_req, res) => {
    const products = await listProducts();

    res.json({ products });
  },
);

export const getProductController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const product = await getProductById(id);

    res.json({ product });
  },
);

export const createProductController: RequestHandler = asyncHandler(
  async (req, res) => {
    const product = await createProduct(req.body);

    res.status(201).json({ product });
  },
);

export const updateProductController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const product = await updateProduct(id, req.body);

    res.json({ product });
  },
);

export const deactivateProductController: RequestHandler = asyncHandler(
  async (req, res) => {
    const { id } = req.params as { id: string };
    const product = await deactivateProduct(id);

    res.json({ product });
  },
);
