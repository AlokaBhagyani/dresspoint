"use client";

import { useState } from "react";

type OrderItem = {
  id: string;
  productName: string;
  productImage: string;
  color: string;
  size: string;
  quantity: number;
  unitPriceCents: number;
};

type AdminOrder = {
  id: string;
  userId: string;
  stripeSessionId: string | null;
  status: string;
  totalCents: number;
  createdAt: string;
  shippingAddress: {
    fullName?: string;
    line1?: string;
    line2?: string;
    city?: string;
    country?: string;
  };
  items: OrderItem[];
};
const STATUS_OPTIONS = [
  "pending",
  "paid",
  "shipped",
  "delivered",
  "cancelled",
];

function formatPrice(cents: number) {
  return `Rs. ${(cents / 100).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "shipped":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "delivered":
      return "bg-green-100 text-green-800 border-green-200";
    case "cancelled":
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "bg-amber-100 text-amber-800 border-amber-200";
  }
}

export default function AdminOrdersClient({
  initialOrders,
}: {
  initialOrders: AdminOrder[];
}) {
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleStatusChange(orderId: string, newStatus: string) {
    setUpdatingId(orderId);
    setError(null);

    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update status");
      }

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update order status"
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center text-sm text-neutral-600">
          No orders found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-neutral-200 text-sm">
            <thead className="bg-neutral-50 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((order) => {
                const paymentLabel = order.stripeSessionId?.startsWith("card_")
                  ? "Card"
                  : "COD";

                return (
                  <tr key={order.id} className="align-top hover:bg-neutral-50/50">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="font-mono font-medium text-neutral-900">
                        #{order.id.slice(0, 8)}
                      </div>
                      <div className="text-xs text-neutral-500">
                        {formatDate(order.createdAt)}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="font-medium text-neutral-900">
                        {order.shippingAddress.fullName}
                      </div>
                      <div className="text-xs text-neutral-500">
                        {order.shippingAddress.line1},{" "}
                        {order.shippingAddress.city}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <ul className="space-y-1 text-xs text-neutral-700">
                        {order.items.map((item) => (
                          <li key={item.id}>
                            {item.quantity}x {item.productName}{" "}
                            <span className="text-neutral-400">
                              ({item.size})
                            </span>
                          </li>
                        ))}
                      </ul>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-neutral-700">
                      {paymentLabel}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap font-semibold text-neutral-900">
                      {formatPrice(order.totalCents)}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold capitalize focus:outline-none disabled:opacity-50 ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option
                            key={status}
                            value={status}
                            className="bg-white text-neutral-900"
                          >
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}