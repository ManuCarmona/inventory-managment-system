import type { Prisma } from "@prisma/client";

import { prisma } from "../../config/prisma";
import { HttpError } from "../../utils/httpError";
import type {
  CreateBatchInput,
  ListBatchesQuery,
  UpdateBatchInput,
} from "./batches.schemas";

const batchSelect = {
  id: true,
  batchNumber: true,
  expirationDate: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  product: {
    select: {
      id: true,
      sku: true,
      name: true,
      isActive: true,
    },
  },
};

async function ensureActiveProduct(productId: string) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product || !product.isActive) {
    throw new HttpError(400, "Product does not exist or is inactive");
  }

  return product;
}

export async function listBatches(query: ListBatchesQuery) {
  const where: Prisma.BatchWhereInput = {};

  if (query.productId) {
    where.productId = query.productId;
  }

  return prisma.batch.findMany({
    where,
    select: batchSelect,
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getBatchById(id: string) {
  const batch = await prisma.batch.findUnique({
    where: { id },
    select: batchSelect,
  });

  if (!batch) {
    throw new HttpError(404, "Batch not found");
  }

  return batch;
}

export async function createBatch(input: CreateBatchInput) {
  await ensureActiveProduct(input.productId);

  const existingBatch = await prisma.batch.findUnique({
    where: {
      productId_batchNumber: {
        productId: input.productId,
        batchNumber: input.batchNumber,
      },
    },
  });

  if (existingBatch) {
    throw new HttpError(409, "Batch number is already in use for this product");
  }

  const data: Prisma.BatchUncheckedCreateInput = {
    productId: input.productId,
    batchNumber: input.batchNumber,
  };

  if (input.expirationDate !== undefined) {
    data.expirationDate = new Date(input.expirationDate);
  }

  return prisma.batch.create({
    data,
    select: batchSelect,
  });
}

export async function updateBatch(id: string, input: UpdateBatchInput) {
  const currentBatch = await prisma.batch.findUnique({
    where: { id },
  });

  if (!currentBatch) {
    throw new HttpError(404, "Batch not found");
  }

  if (input.batchNumber) {
    const existingBatch = await prisma.batch.findUnique({
      where: {
        productId_batchNumber: {
          productId: currentBatch.productId,
          batchNumber: input.batchNumber,
        },
      },
    });

    if (existingBatch && existingBatch.id !== id) {
      throw new HttpError(409, "Batch number is already in use for this product");
    }
  }

  const data: Prisma.BatchUpdateInput = {};

  if (input.batchNumber !== undefined) {
    data.batchNumber = input.batchNumber;
  }

  if (input.expirationDate !== undefined) {
    data.expirationDate =
      input.expirationDate === null ? null : new Date(input.expirationDate);
  }

  if (input.isActive !== undefined) {
    data.isActive = input.isActive;
  }

  return prisma.batch.update({
    where: { id },
    data,
    select: batchSelect,
  });
}

export async function deactivateBatch(id: string) {
  await getBatchById(id);

  return prisma.batch.update({
    where: { id },
    data: {
      isActive: false,
    },
    select: batchSelect,
  });
}
