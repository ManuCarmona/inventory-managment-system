import { z } from "zod";

export const batchIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listBatchesSchema = z.object({
  query: z.object({
    productId: z.string().uuid().optional(),
  }),
});

export const createBatchSchema = z.object({
  body: z.object({
    productId: z.string().uuid(),
    batchNumber: z.string().trim().min(2).max(80).toUpperCase(),
    expirationDate: z.string().datetime().optional(),
  }),
});

export const updateBatchSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z
    .object({
      batchNumber: z.string().trim().min(2).max(80).toUpperCase().optional(),
      expirationDate: z.string().datetime().nullable().optional(),
      isActive: z.boolean().optional(),
    })
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field is required",
    }),
});

export type ListBatchesQuery = z.infer<typeof listBatchesSchema>["query"];
export type CreateBatchInput = z.infer<typeof createBatchSchema>["body"];
export type UpdateBatchInput = z.infer<typeof updateBatchSchema>["body"];
