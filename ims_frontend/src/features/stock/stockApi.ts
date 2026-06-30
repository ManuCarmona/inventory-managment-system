import { apiRequest } from "../../lib/apiClient";
import type {
  Batch,
  InventoryBalance,
  StockMovement,
  Warehouse,
} from "../../types/api";

export type CreateWarehousePayload = {
  name: string;
  location?: string;
};

export type CreateBatchPayload = {
  productId: string;
  batchNumber: string;
  expirationDate?: string;
};

export type CreateStockMovementPayload = {
  type: "IN" | "OUT" | "ADJUSTMENT";
  warehouseId: string;
  reason?: string;
  items: Array<{
    productId: string;
    batchId: string;
    quantity: number;
  }>;
};

export function listWarehouses(token: string) {
  return apiRequest<{ warehouses: Warehouse[] }>("/warehouses", { token });
}

export function createWarehouse(token: string, payload: CreateWarehousePayload) {
  return apiRequest<{ warehouse: Warehouse }>("/warehouses", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function listBatches(token: string, productId?: string) {
  const search = productId ? `?productId=${productId}` : "";

  return apiRequest<{ batches: Batch[] }>(`/batches${search}`, { token });
}

export function createBatch(token: string, payload: CreateBatchPayload) {
  return apiRequest<{ batch: Batch }>("/batches", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function listInventory(token: string) {
  return apiRequest<{ inventory: InventoryBalance[] }>("/inventory", { token });
}

export function listStockMovements(token: string) {
  return apiRequest<{ stockMovements: StockMovement[] }>("/stock-movements", {
    token,
  });
}

export function createStockMovement(
  token: string,
  payload: CreateStockMovementPayload,
) {
  return apiRequest<{ stockMovement: StockMovement }>("/stock-movements", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}
