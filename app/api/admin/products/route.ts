import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { desc } from "drizzle-orm";
import { getDb, products } from "@/db";

function toSlug(text: string) {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") +
    "-" +
    Date.now().toString().slice(-4)
  );
}

// Admin login session එක check කරන function එක
async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session")?.value;
  return Boolean(session && session === process.env.ADMIN_SECRET);
}

// දැනට තියෙන products list එක ගන්න
export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getDb();
    const list = await db
      .select()
      .from(products)
      .orderBy(desc(products.createdAt));

    return NextResponse.json({ products: list });
  } catch (error) {
    console.error("GET /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}

// අලුත් product එකක් add කරන්න
export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const description = String(body.description ?? "").trim();
    const gender = String(body.gender ?? "women").trim();
    const category = String(body.category ?? "Dresses").trim();
    const price = Number(body.price);
    const oldPrice = body.oldPrice ? Number(body.oldPrice) : null;
    const stock = Number(body.stock ?? 25);
    const badge = body.badge ? String(body.badge).trim() : null;
    const isAiPick = Boolean(body.isAiPick);

    if (!name || !description || !Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "Name, description, and a valid price are required." },
        { status: 400 }
      );
    }

    const toArray = (val: unknown) =>
      String(val ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    const images = toArray(body.images);
    if (images.length === 0) {
      return NextResponse.json(
        { error: "At least one image URL is required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [inserted] = await db
      .insert(products)
      .values({
        slug: toSlug(name),
        name,
        description,
        gender,
        category,
        priceCents: Math.round(price * 100),
        oldPriceCents:
          oldPrice && Number.isFinite(oldPrice) && oldPrice > 0
            ? Math.round(oldPrice * 100)
            : null,
        colors: toArray(body.colors),
        sizes: toArray(body.sizes),
        occasions: toArray(body.occasions),
        tags: toArray(body.tags),
        images,
        badge: badge || null,
        stock: Number.isFinite(stock) ? stock : 25,
        isAiPick,
      })
      .returning();

    return NextResponse.json({ product: inserted }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Failed to add product." },
      { status: 500 }
    );
  }
}