import type { Prisma } from "@prisma/client";

import { prisma } from "../../config/prisma";
import { HttpError } from "../../utils/httpError";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "./categories.schemas";

const categorySelect = {
  id: true,
  name: true,
  description: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export async function listCategories() {
  return prisma.category.findMany({
    select: categorySelect,
    orderBy: {
      name: "asc",
    },
  });
}

export async function getCategoryById(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
    select: categorySelect,
  });

  if (!category) {
    throw new HttpError(404, "Category not found");
  }

  return category;
}

export async function createCategory(input: CreateCategoryInput) {
  const existingCategory = await prisma.category.findUnique({
    where: { name: input.name },
  });

  if (existingCategory) {
    throw new HttpError(409, "Category name is already in use");
  }

  const data: Prisma.CategoryCreateInput = {
    name: input.name,
  };

  if (input.description !== undefined) {
    data.description = input.description;
  }

  return prisma.category.create({
    data,
    select: categorySelect,
  });
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
  await getCategoryById(id);

  if (input.name) {
    const existingCategory = await prisma.category.findUnique({
      where: { name: input.name },
    });

    if (existingCategory && existingCategory.id !== id) {
      throw new HttpError(409, "Category name is already in use");
    }
  }

  const data: Prisma.CategoryUpdateInput = {};

  if (input.name !== undefined) {
    data.name = input.name;
  }

  if (input.description !== undefined) {
    data.description = input.description;
  }

  if (input.isActive !== undefined) {
    data.isActive = input.isActive;
  }

  return prisma.category.update({
    where: { id },
    data,
    select: categorySelect,
  });
}

export async function deactivateCategory(id: string) {
  await getCategoryById(id);

  return prisma.category.update({
    where: { id },
    data: {
      isActive: false,
    },
    select: categorySelect,
  });
}
