import { z } from "zod";

export const warehouseIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const createWarehouseSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    location: z.string().trim().max(500).optional(),
  }),
});

export const updateWarehouseSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),
      location: z.string().trim().max(500).nullable().optional(),
      isActive: z.boolean().optional(),
    })
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field is required",
    }),
});

export type CreateWarehouseInput = z.infer<typeof createWarehouseSchema>["body"];
export type UpdateWarehouseInput = z.infer<typeof updateWarehouseSchema>["body"];
