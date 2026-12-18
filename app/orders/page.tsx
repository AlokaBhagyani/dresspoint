import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { desc, eq, inArray } from "drizzle-orm";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDb, orderItems, orders } from "@/db";

export const instant = false;

function formatPrice(cents: number) {
  return `Rs. ${(cents / 100).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getStatusBadgeClass(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
      return "bg-emerald-100 text-emerald-800";
    case "shipped":
      return "bg-blue-100 text-blue-800";
    case "delivered":
      return "bg-green-100 text-green-800";
    case "cancelled":
      return "bg-red-100 text-red-800";
    default:
      return "bg-amber-100 text-amber-800";
  }
}

export default async function OrdersPage() {
  await connection();

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/orders");
  }

  const db = getDb();
  const userOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, user.id))
    .orderBy(desc(orders.createdAt));

  const orderIds = userOrders.map((order) => order.id);
  const allItems =
    orderIds.length > 0
      ? await db
          .select()
          .from(orderItems)
          .where(inArray(orderItems.orderId, orderIds))
      : [];

  const itemsByOrderId = allItems.reduce<Record<string, typeof allItems>>(
    (acc, item) => {
      if (!acc[item.orderId]) {
        acc[item.orderId] = [];
      }
      acc[item.orderId].push(item);
      return acc;
    },
    {}
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            View your past orders and current delivery status.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          Continue Shopping
        </Link>
      </div>

      {userOrders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center">
          <h2 className="text-lg font-medium text-neutral-900">
            No orders yet
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            When you place an order, it will appear here.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {userOrders.map((order) => {
            const items = itemsByOrderId[order.id] ?? [];
            const paymentLabel = order.stripeSessionId?.startsWith("card_")
              ? "Card"
              : "Cash on Delivery";

            return (
              <section
                key={order.id}
                className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 bg-neutral-50 px-6 py-4">
                  <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
                    <div>
                      <span className="block text-xs uppercase text-neutral-500">
                        Order ID
                      </span>
                      <span className="font-mono font-medium text-neutral-900">
                        #{order.id.slice(0, 8)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs uppercase text-neutral-500">
                        Date
                      </span>
                      <span className="font-medium text-neutral-900">
                        {formatDate(order.createdAt)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs uppercase text-neutral-500">
                        Payment
                      </span>
                      <span className="font-medium text-neutral-900">
                        {paymentLabel}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs uppercase text-neutral-500">
                        Total
                      </span>
                      <span className="font-semibold text-neutral-900">
                        {formatPrice(order.totalCents)}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusBadgeClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                {/* Order Items */}
                <ul className="divide-y divide-neutral-100 px-6">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-4 py-4"
                    >
                      {item.productImage ? (
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="h-16 w-16 rounded-md border border-neutral-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-md bg-neutral-100 text-xs text-neutral-400">
                          No image
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-neutral-900">
                          {item.productName}
                        </p>
                        <p className="mt-0.5 text-sm text-neutral-500">
                          Size: {item.size}
                          {item.color ? ` · Color: ${item.color}` : ""} · Qty:{" "}
                          {item.quantity}
                        </p>
                      </div>

                      <div className="text-right text-sm font-medium text-neutral-900">
                        {formatPrice(item.unitPriceCents * item.quantity)}
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Shipping Summary */}
                <div className="border-t border-neutral-100 bg-neutral-50/50 px-6 py-3 text-xs text-neutral-600">
                  <span className="font-medium text-neutral-800">
                    Shipping to:
                  </span>{" "}
                  {order.shippingAddress.fullName},{" "}
                  {order.shippingAddress.line1}
                  {order.shippingAddress.line2
                    ? `, ${order.shippingAddress.line2}`
                    : ""}
                  , {order.shippingAddress.city}
                  {order.shippingAddress.country
                    ? `, ${order.shippingAddress.country}`
                    : ""}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}