import { NextResponse } from "next/server";
import { desc, eq, inArray } from "drizzle-orm";
import crypto from "crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDb, orderItems, orders, type ShippingAddress } from "@/db";

type IncomingItem = {
  productId: string;
  productName: string;
  productImage: string;
  color?: string;
  size?: string;
  quantity: number;
  unitPriceCents: number;
};

type CreateOrderBody = {
  items: IncomingItem[];
  shippingAddress: ShippingAddress;
  promoCode?: string | null;
  subtotalCents: number;
  discountCents?: number;
  shippingCents?: number;
  taxCents?: number;
  totalCents: number;
  paymentMethod?: "cod" | "card";
};

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, user.id))
      .orderBy(desc(orders.createdAt));

    if (userOrders.length === 0) {
      return NextResponse.json({ orders: [] });
    }

    const orderIds = userOrders.map((order) => order.id);
    const items = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    const itemsByOrderId = items.reduce<Record<string, typeof items>>(
      (acc, item) => {
        if (!acc[item.orderId]) {
          acc[item.orderId] = [];
        }
        acc[item.orderId].push(item);
        return acc;
      },
      {}
    );

    const ordersWithItems = userOrders.map((order) => ({
      ...order,
      items: itemsByOrderId[order.id] ?? [],
    }));

    return NextResponse.json({ orders: ordersWithItems });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to load orders" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to place an order." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as CreateOrderBody;

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const { shippingAddress } = body;
    if (
      !shippingAddress?.fullName ||
      !shippingAddress?.line1 ||
      !shippingAddress?.city
    ) {
      return NextResponse.json(
        { error: "Please fill in the required shipping details." },
        { status: 400 }
      );
    }

    const paymentPrefix = body.paymentMethod === "card" ? "card" : "cod";
    const sessionReference = `${paymentPrefix}_${crypto.randomUUID()}`;
    const status = body.paymentMethod === "card" ? "paid" : "pending";

    const db = getDb();

    const [createdOrder] = await db
      .insert(orders)
      .values({
        userId: user.id,
        stripeSessionId: sessionReference,
        status,
        promoCode: body.promoCode ?? null,
        subtotalCents: Math.max(0, Math.round(body.subtotalCents)),
        discountCents: Math.max(0, Math.round(body.discountCents ?? 0)),
        shippingCents: Math.max(0, Math.round(body.shippingCents ?? 0)),
        taxCents: Math.max(0, Math.round(body.taxCents ?? 0)),
        totalCents: Math.max(0, Math.round(body.totalCents)),
        shippingAddress: {
          fullName: shippingAddress.fullName,
          line1: shippingAddress.line1,
          line2: shippingAddress.line2 ?? "",
          city: shippingAddress.city,
          state: shippingAddress.state ?? "",
          postalCode: shippingAddress.postalCode ?? "",
          country: shippingAddress.country ?? "Sri Lanka",
        },
      })
      .returning();

    await db.insert(orderItems).values(
      body.items.map((item) => ({
        orderId: createdOrder.id,
        productId: item.productId,
        productName: item.productName,
        productImage: item.productImage,
        color: item.color ?? "",
        size: item.size ?? "M",
        quantity: Math.max(1, Math.round(item.quantity)),
        unitPriceCents: Math.max(0, Math.round(item.unitPriceCents)),
      }))
    );

    return NextResponse.json(
      { order: createdOrder },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to place order. Please try again." },
      { status: 500 }
    );
  }
}