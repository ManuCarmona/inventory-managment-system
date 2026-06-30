import { z } from "zod";

export const listInventorySchema = z.object({
  query: z.object({
    productId: z.string().uuid().optional(),
    batchId: z.string().uuid().optional(),
    warehouseId: z.string().uuid().optional(),
  }),
});

export type ListInventoryQuery = z.infer<typeof listInventorySchema>["query"];
