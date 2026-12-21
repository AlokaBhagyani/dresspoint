import { NextRequest, NextResponse } from "next/server";
import { queryProducts } from "@/lib/catalog";
import { productQuerySchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const rawParams = {
      gender: sp.get("gender") ?? undefined,
      category: sp.get("category") ?? undefined,
      color: sp.get("color") ?? undefined,
      size: sp.get("size") ?? undefined,
      occasion: sp.get("occasion") ?? undefined,
      minPrice: sp.get("minPrice") ?? undefined,
      maxPrice: sp.get("maxPrice") ?? undefined,
      search: sp.get("search") ?? undefined,
      sort: sp.get("sort") ?? undefined,
      page: sp.get("page") ?? undefined,
      limit: sp.get("limit") ?? undefined,
    };

    const parsed = productQuerySchema.safeParse(rawParams);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query parameters", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const result = await queryProducts(parsed.data);

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    console.error("[GET /api/products] error:", err);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}
