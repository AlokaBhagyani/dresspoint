import fs from "node:fs";
import path from "node:path";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../db/schema";
import { SEED_PRODUCTS } from "../lib/seed-products";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const rawVal = trimmed.slice(eqIndex + 1).trim();
    const val = rawVal.replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const SAMPLE_REVIEWS = [
  {
    authorName: "Amara S.",
    rating: 5,
    comment: "The fabric drape is gorgeous and true to size. Looks even better in person!",
  },
  {
    authorName: "Liam K.",
    rating: 5,
    comment: "Super comfortable and cleanly tailored. Received compliments on the first wear.",
  },
  {
    authorName: "Maya R.",
    rating: 4,
    comment: "Great everyday quality and lovely color tone. Fast delivery too.",
  },
];

async function main() {
  loadEnvLocal();
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("ERROR: DATABASE_URL is missing in .env.local");
    process.exit(1);
  }

  const client = postgres(databaseUrl, { prepare: false, max: 1 });
  const db = drizzle(client, { schema });

  try {
    console.log(`Seeding ${SEED_PRODUCTS.length} products into PostgreSQL...`);

    for (const item of SEED_PRODUCTS) {
      await db
        .insert(schema.products)
        .values({
          slug: item.slug,
          name: item.name,
          description: item.description,
          gender: item.gender,
          category: item.category,
          priceCents: item.priceCents,
          oldPriceCents: item.oldPriceCents,
          colors: item.colors,
          sizes: item.sizes,
          occasions: item.occasions,
          tags: item.tags,
          images: item.images,
          badge: item.badge,
          rating: item.rating,
          reviewCount: item.reviewCount,
          stock: item.stock,
          isAiPick: item.isAiPick,
        })
        .onConflictDoUpdate({
          target: schema.products.slug,
          set: {
            name: item.name,
            description: item.description,
            gender: item.gender,
            category: item.category,
            priceCents: item.priceCents,
            oldPriceCents: item.oldPriceCents,
            colors: item.colors,
            sizes: item.sizes,
            occasions: item.occasions,
            tags: item.tags,
            images: item.images,
            badge: item.badge,
            rating: item.rating,
            reviewCount: item.reviewCount,
            stock: item.stock,
            isAiPick: item.isAiPick,
            updatedAt: new Date(),
          },
        });
    }

    const existingReviewsCount = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.reviews);

    if ((existingReviewsCount[0]?.count ?? 0) === 0) {
      const seededProducts = await db.select({ id: schema.products.id }).from(schema.products);
      const reviewValues = seededProducts.slice(0, 20).flatMap((prod, idx) => {
        const rev = SAMPLE_REVIEWS[idx % SAMPLE_REVIEWS.length];
        return [
          {
            productId: prod.id,
            authorName: rev.authorName,
            rating: rev.rating,
            comment: rev.comment,
          },
        ];
      });
      if (reviewValues.length > 0) {
        await db.insert(schema.reviews).values(reviewValues);
      }
    }

    const totalRow = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.products);
    const womenRow = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.products)
      .where(eq(schema.products.gender, "women"));

    console.log(
      `Seed complete! Total products: ${totalRow[0]?.count ?? 0} (Women: ${womenRow[0]?.count ?? 0}).`
    );
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
