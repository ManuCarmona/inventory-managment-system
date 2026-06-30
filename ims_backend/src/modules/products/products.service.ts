import type { Prisma } from "@prisma/client";

import { prisma } from "../../config/prisma";
import { HttpError } from "../../utils/httpError";
import type {
  CreateProductInput,
  UpdateProductInput,
} from "./products.schemas";

const productSelect = {
  id: true,
  sku: true,
  name: true,
  description: true,
  minStock: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  },
};

async function ensureActiveCategory(categoryId: string) {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!category || !category.isActive) {
    throw new HttpError(400, "Category does not exist or is inactive");
  }

  return category;
}

export async function listProducts() {
  return prisma.product.findMany({
    select: productSelect,
    orderBy: {
      name: "asc",
    },
  });
}

export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    select: productSelect,
  });

  if (!product) {
    throw new HttpError(404, "Product not found");
  }

  return product;
}

export async function createProduct(input: CreateProductInput) {
  await ensureActiveCategory(input.categoryId);

  const existingProduct = await prisma.product.findUnique({
    where: { sku: input.sku },
  });

  if (existingProduct) {
    throw new HttpError(409, "SKU is already in use");
  }

  const data: Prisma.ProductUncheckedCreateInput = {
    sku: input.sku,
    name: input.name,
    minStock: input.minStock,
    categoryId: input.categoryId,
  };

  if (input.description !== undefined) {
    data.description = input.description;
  }

  return prisma.product.create({
    data,
    select: productSelect,
  });
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  await getProductById(id);

  if (input.categoryId) {
    await ensureActiveCategory(input.categoryId);
  }

  if (input.sku) {
    const existingProduct = await prisma.product.findUnique({
      where: { sku: input.sku },
    });

    if (existingProduct && existingProduct.id !== id) {
      throw new HttpError(409, "SKU is already in use");
    }
  }

  const data: Prisma.ProductUpdateInput = {};

  if (input.sku !== undefined) {
    data.sku = input.sku;
  }

  if (input.name !== undefined) {
    data.name = input.name;
  }

  if (input.description !== undefined) {
    data.description = input.description;
  }

  if (input.minStock !== undefined) {
    data.minStock = input.minStock;
  }

  if (input.isActive !== undefined) {
    data.isActive = input.isActive;
  }

  if (input.categoryId !== undefined) {
    data.category = {
      connect: {
        id: input.categoryId,
      },
    };
  }

  return prisma.product.update({
    where: { id },
    data,
    select: productSelect,
  });
}

export async function deactivateProduct(id: string) {
  await getProductById(id);

  return prisma.product.update({
    where: { id },
    data: {
      isActive: false,
    },
    select: productSelect,
  });
}
