import { z } from "zod";

export const stockMovementIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listStockMovementsSchema = z.object({
  query: z.object({
    type: z.enum(["IN", "OUT", "ADJUSTMENT"]).optional(),
    warehouseId: z.string().uuid().optional(),
    productId: z.string().uuid().optional(),
  }),
});

export const createStockMovementSchema = z.object({
  body: z.object({
    type: z.enum(["IN", "OUT", "ADJUSTMENT"]),
    warehouseId: z.string().uuid(),
    reason: z.string().trim().max(500).optional(),
    items: z
      .array(
        z.object({
          productId: z.string().uuid(),
          batchId: z.string().uuid(),
          quantity: z.number().int().min(0),
        }),
      )
      .min(1),
  }),
});

export type CreateStockMovementInput = z.infer<
  typeof createStockMovementSchema
>["body"];

export type ListStockMovementsQuery = z.infer<
  typeof listStockMovementsSchema
>["query"];
