import type { Prisma } from "@prisma/client";

import { prisma } from "../../config/prisma";
import { HttpError } from "../../utils/httpError";
import type {
  CreateWarehouseInput,
  UpdateWarehouseInput,
} from "./warehouses.schemas";

const warehouseSelect = {
  id: true,
  name: true,
  location: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export async function listWarehouses() {
  return prisma.warehouse.findMany({
    select: warehouseSelect,
    orderBy: {
      name: "asc",
    },
  });
}

export async function getWarehouseById(id: string) {
  const warehouse = await prisma.warehouse.findUnique({
    where: { id },
    select: warehouseSelect,
  });

  if (!warehouse) {
    throw new HttpError(404, "Warehouse not found");
  }

  return warehouse;
}

export async function createWarehouse(input: CreateWarehouseInput) {
  const existingWarehouse = await prisma.warehouse.findUnique({
    where: { name: input.name },
  });

  if (existingWarehouse) {
    throw new HttpError(409, "Warehouse name is already in use");
  }

  const data: Prisma.WarehouseCreateInput = {
    name: input.name,
  };

  if (input.location !== undefined) {
    data.location = input.location;
  }

  return prisma.warehouse.create({
    data,
    select: warehouseSelect,
  });
}

export async function updateWarehouse(id: string, input: UpdateWarehouseInput) {
  await getWarehouseById(id);

  if (input.name) {
    const existingWarehouse = await prisma.warehouse.findUnique({
      where: { name: input.name },
    });

    if (existingWarehouse && existingWarehouse.id !== id) {
      throw new HttpError(409, "Warehouse name is already in use");
    }
  }

  const data: Prisma.WarehouseUpdateInput = {};

  if (input.name !== undefined) {
    data.name = input.name;
  }

  if (input.location !== undefined) {
    data.location = input.location;
  }

  if (input.isActive !== undefined) {
    data.isActive = input.isActive;
  }

  return prisma.warehouse.update({
    where: { id },
    data,
    select: warehouseSelect,
  });
}

export async function deactivateWarehouse(id: string) {
  await getWarehouseById(id);

  return prisma.warehouse.update({
    where: { id },
    data: {
      isActive: false,
    },
    select: warehouseSelect,
  });
}
