import { NextRequest, NextResponse } from "next/server";
import { getProductWithDetails } from "@/lib/catalog";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id || id.length > 120) {
      return NextResponse.json({ error: "Invalid product identifier" }, { status: 400 });
    }

    const data = await getProductWithDetails(id);
    if (!data) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    console.error("[GET /api/products/[id]] error:", err);
    return NextResponse.json({ error: "Failed to load product" }, { status: 500 });
  }
}
