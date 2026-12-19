import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { desc, inArray } from "drizzle-orm";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDb, orderItems, orders } from "@/db";
import { isAdminEmail } from "@/lib/admin";
import AdminOrdersClient from "@/app/components/admin/AdminOrdersClient";
import AdminNav from "@/components/admin/AdminNav";

export const instant = false;

export default async function AdminOrdersPage() {
  await connection();

  // 1. /admin/login cookie එකෙන් login වෙලාද කියලා check කරන්න
  const cookieStore = await cookies();
  const adminSession = cookieStore.get("admin_session")?.value;
  const hasAdminCookie = Boolean(
    adminSession && adminSession === process.env.ADMIN_SECRET
  );

  // 2. Cookie එක නැත්නම් විතරක් Supabase auth check කරන්න
  if (!hasAdminCookie) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/admin/login");
    }

    if (!isAdminEmail(user.email)) {
      redirect("/");
    }
  }

  const db = getDb();
  const allOrders = await db
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt));

  const orderIds = allOrders.map((o) => o.id);
  const items =
    orderIds.length > 0
      ? await db
          .select()
          .from(orderItems)
          .where(inArray(orderItems.orderId, orderIds))
      : [];

  const itemsByOrderId = items.reduce<Record<string, typeof items>>(
    (acc, item) => {
      if (!acc[item.orderId]) acc[item.orderId] = [];
      acc[item.orderId].push(item);
      return acc;
    },
    {}
  );

  const formattedOrders = allOrders.map((order) => ({
    ...order,
    createdAt: new Date(order.createdAt).toISOString(),
    items: itemsByOrderId[order.id] ?? [],
  }));

  return (
    <div className="min-h-screen bg-[#faf7ff]">
      <AdminNav />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
            Admin Orders
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Manage all customer orders and update their delivery status.
          </p>
        </div>

        <AdminOrdersClient initialOrders={formattedOrders} />
      </main>
    </div>
  );
}