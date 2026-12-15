import { z } from "zod";

export const productQuerySchema = z.object({
  gender: z.enum(["all", "women", "men", "kids", "unisex", "ai-picks"]).optional().default("all"),
  category: z.string().max(60).optional(),
  color: z.string().max(40).optional(),
  size: z.string().max(20).optional(),
  occasion: z.string().max(40).optional(),
  minPrice: z.coerce.number().min(0).max(10000).optional(),
  maxPrice: z.coerce.number().min(0).max(10000).optional(),
  search: z.string().max(120).optional(),
  sort: z.enum(["featured", "newest", "price-asc", "price-desc", "rating"]).optional().default("featured"),
  page: z.coerce.number().int().min(1).max(100).optional().default(1),
  limit: z.coerce.number().int().min(1).max(60).optional().default(12),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(1, "Name is required").max(80),
  savedSizes: z
    .object({
      top: z.string().max(16).optional(),
      bottom: z.string().max(16).optional(),
      dress: z.string().max(16).optional(),
      shoe: z.string().max(16).optional(),
    })
    .optional(),
});

export type ProductQueryParams = z.infer<typeof productQuerySchema>;
