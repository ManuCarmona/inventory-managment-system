import { apiRequest } from "../../lib/apiClient";
import type { Category, Product } from "../../types/api";

export type CreateCategoryPayload = {
  name: string;
  description?: string;
};

export type CreateProductPayload = {
  sku: string;
  name: string;
  description?: string;
  minStock: number;
  categoryId: string;
};

export function listCategories(token: string) {
  return apiRequest<{ categories: Category[] }>("/categories", { token });
}

export function createCategory(token: string, payload: CreateCategoryPayload) {
  return apiRequest<{ category: Category }>("/categories", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function deactivateCategory(token: string, id: string) {
  return apiRequest<{ category: Category }>(`/categories/${id}`, {
    method: "DELETE",
    token,
  });
}

export function listProducts(token: string) {
  return apiRequest<{ products: Product[] }>("/products", { token });
}

export function createProduct(token: string, payload: CreateProductPayload) {
  return apiRequest<{ product: Product }>("/products", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function deactivateProduct(token: string, id: string) {
  return apiRequest<{ product: Product }>(`/products/${id}`, {
    method: "DELETE",
    token,
  });
}
