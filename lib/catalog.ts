import { and, asc, desc, eq, gte, ilike, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { getDb, products, reviews, type ProductRow, type ReviewRow } from "@/db";
import type { ProductQueryParams } from "@/lib/validation";

export type ProductDTO = {
  id: string;
  slug: string;
  name: string;
  description: string;
  gender: "women" | "men" | "kids" | "unisex";
  category: string;
  price: number;
  priceCents: number;
  oldPrice: number | null;
  oldPriceCents: number | null;
  colors: string[];
  sizes: string[];
  occasions: string[];
  tags: string[];
  images: string[];
  badge: "NEW" | "SALE" | "TRENDING" | "BEST SELLER" | null;
  rating: number;
  reviewCount: number;
  stock: number;
  isAiPick: boolean;
};

export type ReviewDTO = {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type ProductPageResult = {
  items: ProductDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export function toProductDTO(row: ProductRow): ProductDTO {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    gender: row.gender as ProductDTO["gender"],
    category: row.category,
    price: Number((row.priceCents / 100).toFixed(2)),
    priceCents: row.priceCents,
    oldPrice: row.oldPriceCents !== null ? Number((row.oldPriceCents / 100).toFixed(2)) : null,
    oldPriceCents: row.oldPriceCents,
    colors: row.colors ?? [],
    sizes: row.sizes ?? [],
    occasions: row.occasions ?? [],
    tags: row.tags ?? [],
    images: row.images ?? [],
    badge: (row.badge as ProductDTO["badge"]) ?? null,
    rating: Number(row.rating),
    reviewCount: row.reviewCount,
    stock: row.stock,
    isAiPick: row.isAiPick,
  };
}

export function toReviewDTO(row: ReviewRow): ReviewDTO {
  return {
    id: row.id,
    authorName: row.authorName,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.createdAt.toISOString(),
  };
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function queryProducts(params: ProductQueryParams): Promise<ProductPageResult> {
  const db = getDb();
  const conditions: SQL[] = [];

  if (params.gender === "ai-picks") {
    conditions.push(eq(products.isAiPick, true));
  } else if (params.gender && params.gender !== "all") {
    if (params.gender === "women" || params.gender === "men") {
      conditions.push(or(eq(products.gender, params.gender), eq(products.gender, "unisex"))!);
    } else {
      conditions.push(eq(products.gender, params.gender));
    }
  }

  if (params.category && params.category !== "All") {
    if (params.category === "Women's Wear") {
      conditions.push(eq(products.gender, "women"));
    } else if (params.category === "Men's Wear") {
      conditions.push(eq(products.gender, "men"));
    } else {
      conditions.push(eq(products.category, params.category));
    }
  }

  if (params.color && params.color !== "all") {
    conditions.push(sql`${products.colors} @> ARRAY[${params.color.toLowerCase()}]::text[]`);
  }

  if (params.size && params.size !== "all") {
    conditions.push(sql`${products.sizes} @> ARRAY[${params.size}]::text[]`);
  }

  if (params.occasion && params.occasion !== "all") {
    conditions.push(sql`${products.occasions} @> ARRAY[${params.occasion.toLowerCase()}]::text[]`);
  }

  if (typeof params.minPrice === "number") {
    conditions.push(gte(products.priceCents, Math.round(params.minPrice * 100)));
  }

  if (typeof params.maxPrice === "number") {
    conditions.push(lte(products.priceCents, Math.round(params.maxPrice * 100)));
  }

  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim()}%`;
    conditions.push(
      or(
        ilike(products.name, q),
        ilike(products.description, q),
        ilike(products.category, q),
        sql`array_to_string(${products.tags}, ' ') ILIKE ${q}`
      )!
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const orderByClause =
    params.sort === "price-asc"
      ? [asc(products.priceCents), desc(products.rating)]
      : params.sort === "price-desc"
        ? [desc(products.priceCents), desc(products.rating)]
        : params.sort === "newest"
          ? [desc(products.createdAt)]
          : params.sort === "rating"
            ? [desc(products.rating), desc(products.reviewCount)]
            : [desc(products.isAiPick), desc(products.rating), desc(products.reviewCount)];

  const offset = (params.page - 1) * params.limit;

  const [rows, countRows] = await Promise.all([
    db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(...orderByClause)
      .limit(params.limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(products)
      .where(whereClause),
  ]);

  const total = countRows[0]?.count ?? 0;

  return {
    items: rows.map(toProductDTO),
    total,
    page: params.page,
    limit: params.limit,
    totalPages: Math.max(1, Math.ceil(total / params.limit)),
  };
}

export async function getCachedFeaturedProducts(limit = 4): Promise<ProductDTO[]> {
  "use cache";
  cacheLife("minutes");

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(products)
      .where(eq(products.isAiPick, true))
      .orderBy(desc(products.reviewCount), desc(products.rating))
      .limit(limit);

    return rows.map(toProductDTO);
  } catch (err) {
    console.error("Database unavailable during build:", err);
    return [];
  }
}

export async function getProductWithDetails(idOrSlug: string): Promise<{
  product: ProductDTO;
  reviews: ReviewDTO[];
  completeLook: ProductDTO[];
} | null> {
  const db = getDb();
  const isUuid = UUID_REGEX.test(idOrSlug);

  const [row] = await db
    .select()
    .from(products)
    .where(isUuid ? eq(products.id, idOrSlug) : eq(products.slug, idOrSlug))
    .limit(1);

  if (!row) return null;

  const product = toProductDTO(row);

  const complementaryCategories =
    product.category === "Shoes"
      ? ["Bags", "Accessories", "Dresses"]
      : product.category === "Bags"
        ? ["Shoes", "Accessories", "Dresses"]
        : product.category === "Accessories"
          ? ["Shoes", "Bags", "Tops"]
          : ["Shoes", "Bags", "Accessories"];

  const [reviewRows, lookRows] = await Promise.all([
    db
      .select()
      .from(reviews)
      .where(eq(reviews.productId, row.id))
      .orderBy(desc(reviews.createdAt))
      .limit(10),
    db
      .select()
      .from(products)
      .where(
        and(
          ne(products.id, row.id),
          or(
            ...complementaryCategories.map((cat) => eq(products.category, cat))
          )!,
          product.gender === "women" || product.gender === "men"
            ? or(eq(products.gender, product.gender), eq(products.gender, "unisex"))!
            : undefined
        )
      )
      .orderBy(desc(products.isAiPick), desc(products.rating))
      .limit(4),
  ]);

  return {
    product,
    reviews: reviewRows.map(toReviewDTO),
    completeLook: lookRows.map(toProductDTO),
  };
}