import type { Prisma, StockMovementType } from "@prisma/client";

import { prisma } from "../../config/prisma";
import { HttpError } from "../../utils/httpError";
import type {
  CreateStockMovementInput,
  ListStockMovementsQuery,
} from "./stockMovements.schemas";

const stockMovementSelect = {
  id: true,
  type: true,
  reason: true,
  createdAt: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  warehouse: {
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  },
  items: {
    select: {
      id: true,
      quantity: true,
      product: {
        select: {
          id: true,
          sku: true,
          name: true,
        },
      },
      batch: {
        select: {
          id: true,
          batchNumber: true,
          expirationDate: true,
        },
      },
    },
  },
};

export async function listStockMovements(query: ListStockMovementsQuery) {
  const where: Prisma.StockMovementWhereInput = {};

  if (query.type) {
    where.type = query.type;
  }

  if (query.warehouseId) {
    where.warehouseId = query.warehouseId;
  }

  if (query.productId) {
    where.items = {
      some: {
        productId: query.productId,
      },
    };
  }

  return prisma.stockMovement.findMany({
    where,
    select: stockMovementSelect,
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getStockMovementById(id: string) {
  const stockMovement = await prisma.stockMovement.findUnique({
    where: { id },
    select: stockMovementSelect,
  });

  if (!stockMovement) {
    throw new HttpError(404, "Stock movement not found");
  }

  return stockMovement;
}

export async function createStockMovement(
  userId: string,
  input: CreateStockMovementInput,
) {
  validateQuantities(input);

  return prisma.$transaction(async (tx) => {
    const warehouse = await tx.warehouse.findUnique({
      where: { id: input.warehouseId },
    });

    if (!warehouse || !warehouse.isActive) {
      throw new HttpError(400, "Warehouse does not exist or is inactive");
    }

    for (const item of input.items) {
      await validateMovementItem(tx, item.productId, item.batchId);
    }

    if (input.type === "OUT") {
      for (const item of input.items) {
        await ensureEnoughStock(tx, input.warehouseId, item);
      }
    }

    const data: Prisma.StockMovementUncheckedCreateInput = {
      type: input.type,
      userId,
      warehouseId: input.warehouseId,
      items: {
        create: input.items.map((item) => ({
          productId: item.productId,
          batchId: item.batchId,
          quantity: item.quantity,
        })),
      },
    };

    if (input.reason !== undefined) {
      data.reason = input.reason;
    }

    const stockMovement = await tx.stockMovement.create({
      data,
      select: stockMovementSelect,
    });

    for (const item of input.items) {
      await updateInventoryBalance(tx, input.type, input.warehouseId, item);
    }

    return stockMovement;
  });
}

function validateQuantities(input: CreateStockMovementInput) {
  const hasInvalidQuantity = input.items.some((item) =>
    input.type === "ADJUSTMENT" ? item.quantity < 0 : item.quantity <= 0,
  );

  if (hasInvalidQuantity) {
    throw new HttpError(
      400,
      input.type === "ADJUSTMENT"
        ? "Adjustment quantity must be zero or greater"
        : "Movement quantity must be greater than zero",
    );
  }
}

async function validateMovementItem(
  tx: Prisma.TransactionClient,
  productId: string,
  batchId: string,
) {
  const product = await tx.product.findUnique({
    where: { id: productId },
  });

  if (!product || !product.isActive) {
    throw new HttpError(400, "Product does not exist or is inactive");
  }

  const batch = await tx.batch.findUnique({
    where: { id: batchId },
  });

  if (!batch || !batch.isActive) {
    throw new HttpError(400, "Batch does not exist or is inactive");
  }

  if (batch.productId !== productId) {
    throw new HttpError(400, "Batch does not belong to the selected product");
  }
}

async function ensureEnoughStock(
  tx: Prisma.TransactionClient,
  warehouseId: string,
  item: CreateStockMovementInput["items"][number],
) {
  const balance = await tx.inventoryBalance.findUnique({
    where: {
      productId_batchId_warehouseId: {
        productId: item.productId,
        batchId: item.batchId,
        warehouseId,
      },
    },
  });

  if (!balance || balance.quantity < item.quantity) {
    throw new HttpError(400, "Insufficient stock");
  }
}

async function updateInventoryBalance(
  tx: Prisma.TransactionClient,
  type: StockMovementType,
  warehouseId: string,
  item: CreateStockMovementInput["items"][number],
) {
  const where = {
    productId_batchId_warehouseId: {
      productId: item.productId,
      batchId: item.batchId,
      warehouseId,
    },
  };

  if (type === "IN") {
    await tx.inventoryBalance.upsert({
      where,
      update: {
        quantity: {
          increment: item.quantity,
        },
      },
      create: {
        productId: item.productId,
        batchId: item.batchId,
        warehouseId,
        quantity: item.quantity,
      },
    });
    return;
  }

  if (type === "OUT") {
    await tx.inventoryBalance.update({
      where,
      data: {
        quantity: {
          decrement: item.quantity,
        },
      },
    });
    return;
  }

  await tx.inventoryBalance.upsert({
    where,
    update: {
      quantity: item.quantity,
    },
    create: {
      productId: item.productId,
      batchId: item.batchId,
      warehouseId,
      quantity: item.quantity,
    },
  });
}
