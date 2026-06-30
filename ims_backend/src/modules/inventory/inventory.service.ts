import type { Prisma } from "@prisma/client";

import { prisma } from "../../config/prisma";
import type { ListInventoryQuery } from "./inventory.schemas";

export async function listInventoryBalances(query: ListInventoryQuery) {
  const where: Prisma.InventoryBalanceWhereInput = {};

  if (query.productId) {
    where.productId = query.productId;
  }

  if (query.batchId) {
    where.batchId = query.batchId;
  }

  if (query.warehouseId) {
    where.warehouseId = query.warehouseId;
  }

  return prisma.inventoryBalance.findMany({
    where,
    select: {
      id: true,
      quantity: true,
      updatedAt: true,
      product: {
        select: {
          id: true,
          sku: true,
          name: true,
          minStock: true,
          isActive: true,
        },
      },
      batch: {
        select: {
          id: true,
          batchNumber: true,
          expirationDate: true,
          isActive: true,
        },
      },
      warehouse: {
        select: {
          id: true,
          name: true,
          isActive: true,
        },
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  });
}
