import { z } from "zod";

export const productIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const createProductSchema = z.object({
  body: z.object({
    sku: z.string().trim().min(2).max(60).toUpperCase(),
    name: z.string().trim().min(2).max(140),
    description: z.string().trim().max(1000).optional(),
    minStock: z.number().int().min(0).default(0),
    categoryId: z.string().uuid(),
  }),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z
    .object({
      sku: z.string().trim().min(2).max(60).toUpperCase().optional(),
      name: z.string().trim().min(2).max(140).optional(),
      description: z.string().trim().max(1000).nullable().optional(),
      minStock: z.number().int().min(0).optional(),
      categoryId: z.string().uuid().optional(),
      isActive: z.boolean().optional(),
    })
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field is required",
    }),
});

export type CreateProductInput = z.infer<typeof createProductSchema>["body"];
export type UpdateProductInput = z.infer<typeof updateProductSchema>["body"];
