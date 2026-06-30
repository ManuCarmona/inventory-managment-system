import { prisma } from "../../config/prisma";

export async function getDashboardMetrics() {
  const [
    activeProducts,
    activeCategories,
    activeWarehouses,
    inventoryBalances,
    recentMovements,
  ] = await Promise.all([
    prisma.product.count({
      where: { isActive: true },
    }),
    prisma.category.count({
      where: { isActive: true },
    }),
    prisma.warehouse.count({
      where: { isActive: true },
    }),
    prisma.inventoryBalance.findMany({
      select: {
        quantity: true,
        product: {
          select: {
            id: true,
            sku: true,
            name: true,
            minStock: true,
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        warehouse: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),
    prisma.stockMovement.findMany({
      take: 5,
      orderBy: {
        createdAt: "desc",
      },
      select: {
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
          },
        },
        items: {
          select: {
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
              },
            },
          },
        },
      },
    }),
  ]);

  const totalStockUnits = inventoryBalances.reduce(
    (total, balance) => total + balance.quantity,
    0,
  );

  const stockByProduct = new Map<
    string,
    {
      productId: string;
      sku: string;
      name: string;
      minStock: number;
      quantity: number;
    }
  >();

  const stockByCategory = new Map<
    string,
    {
      categoryId: string;
      categoryName: string;
      quantity: number;
    }
  >();

  const stockByWarehouse = new Map<
    string,
    {
      warehouseId: string;
      warehouseName: string;
      quantity: number;
    }
  >();

  for (const balance of inventoryBalances) {
    const productEntry = stockByProduct.get(balance.product.id) ?? {
      productId: balance.product.id,
      sku: balance.product.sku,
      name: balance.product.name,
      minStock: balance.product.minStock,
      quantity: 0,
    };
    productEntry.quantity += balance.quantity;
    stockByProduct.set(balance.product.id, productEntry);

    const categoryEntry = stockByCategory.get(balance.product.category.id) ?? {
      categoryId: balance.product.category.id,
      categoryName: balance.product.category.name,
      quantity: 0,
    };
    categoryEntry.quantity += balance.quantity;
    stockByCategory.set(balance.product.category.id, categoryEntry);

    const warehouseEntry = stockByWarehouse.get(balance.warehouse.id) ?? {
      warehouseId: balance.warehouse.id,
      warehouseName: balance.warehouse.name,
      quantity: 0,
    };
    warehouseEntry.quantity += balance.quantity;
    stockByWarehouse.set(balance.warehouse.id, warehouseEntry);
  }

  const lowStockProducts = Array.from(stockByProduct.values())
    .filter((product) => product.quantity <= product.minStock)
    .sort((a, b) => a.quantity - b.quantity);

  return {
    summary: {
      activeProducts,
      activeCategories,
      activeWarehouses,
      totalStockUnits,
      lowStockProducts: lowStockProducts.length,
      recentMovements: recentMovements.length,
    },
    lowStockProducts,
    stockByCategory: Array.from(stockByCategory.values()).sort((a, b) =>
      a.categoryName.localeCompare(b.categoryName),
    ),
    stockByWarehouse: Array.from(stockByWarehouse.values()).sort((a, b) =>
      a.warehouseName.localeCompare(b.warehouseName),
    ),
    recentMovements,
  };
}
