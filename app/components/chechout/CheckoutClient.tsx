"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/useCartStore";
import { useToastStore } from "@/store/useToastStore";

type CheckoutClientProps = {
  userEmail: string;
  initialFullName: string;
};

export default function CheckoutClient({
  userEmail,
  initialFullName,
}: CheckoutClientProps) {
  const router = useRouter();
  const { items, promoCode, clearCart } = useCartStore();
  const showToast = useToastStore((s) => s.showToast);

  const activeItems = useMemo(
    () => items.filter((i) => !i.savedForLater),
    [items]
  );

  const [fullName, setFullName] = useState(initialFullName);
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("Sri Lanka");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "card">("cod");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<{
    id: string;
    totalCents: number;
  } | null>(null);

  const subtotalCents = useMemo(
    () =>
      activeItems.reduce(
        (sum, item) => sum + item.priceCents * item.quantity,
        0
      ),
    [activeItems]
  );

  const discountCents =
    promoCode?.toUpperCase() === "DRESS10"
      ? Math.round(subtotalCents * 0.1)
      : 0;
  const shippingCents =
    activeItems.length === 0 || subtotalCents >= 7500 ? 0 : 799;
  const taxCents = 0;
  const totalCents = Math.max(
    0,
    subtotalCents - discountCents + shippingCents + taxCents
  );

  const formatPrice = (cents: number) =>
    `Rs. ${(cents / 100).toLocaleString("en-LK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (activeItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!fullName.trim() || !line1.trim() || !city.trim()) {
      setError("Please fill in your full name, street address, and city.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: activeItems.map((item) => ({
            productId: item.productId,
            productName: item.name,
            productImage: item.image ?? "",
            color: item.color ?? "",
            size: item.size ?? "M",
            quantity: item.quantity,
            unitPriceCents: item.priceCents,
          })),
          shippingAddress: {
            fullName: fullName.trim(),
            line1: line1.trim(),
            line2: line2.trim(),
            city: city.trim(),
            state: state.trim(),
            postalCode: postalCode.trim(),
            country: country.trim() || "Sri Lanka",
          },
          promoCode: promoCode ?? null,
          subtotalCents,
          discountCents,
          shippingCents,
          taxCents,
          totalCents,
          paymentMethod,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to place order.");
      }

      clearCart();
      showToast("Order placed successfully!");
      setOrderSuccess({
        id: data.order.id,
        totalCents: data.order.totalCents,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (orderSuccess) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center shadow-sm md:p-12">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
          ✓
        </div>
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
          Order Placed Successfully!
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Thank you for shopping with DressPoint. Your order reference is:
        </p>
        <p className="mt-2 inline-block rounded-xl bg-purple-50 px-4 py-2 font-mono text-sm font-semibold text-purple-700">
          {orderSuccess.id}
        </p>
        <p className="mt-4 text-sm text-gray-700">
          Total:{" "}
          <span className="font-semibold">
            {formatPrice(orderSuccess.totalCents)}
          </span>
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/profile"
            className="rounded-full bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
          >
            View My Profile
          </Link>
          <Link
            href="/"
            className="rounded-full border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (activeItems.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-10 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-gray-600">
          Add some items to your bag before checking out.
        </p>
        <button
          type="button"
          onClick={() => router.push("/cart")}
          className="mt-6 rounded-full bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
        >
          Back to Cart
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
        {/* Left: Shipping & Payment */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Shipping Address
            </h2>
            <p className="mb-6 text-xs text-gray-500">
              Ordering as{" "}
              <span className="font-medium text-gray-700">{userEmail}</span>
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Address Line 1 *
                </label>
                <input
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="Street address, house number"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Address Line 2 (Optional)
                </label>
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="Apartment, suite, landmark"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Colombo"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  State / Province
                </label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Western"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="00100"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Country
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Payment Method
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === "cod"
                    ? "border-purple-600 bg-purple-50/50"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="accent-purple-600"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Cash on Delivery
                  </p>
                  <p className="text-xs text-gray-500">Pay when you receive</p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === "card"
                    ? "border-purple-600 bg-purple-50/50"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={() => setPaymentMethod("card")}
                  className="accent-purple-600"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Card (Demo)
                  </p>
                  <p className="text-xs text-gray-500">Instant paid status</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-6 rounded-3xl bg-white p-6 shadow-sm md:p-8">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Order Summary
            </h2>

            <div className="max-h-72 space-y-4 overflow-y-auto pr-1">
              {activeItems.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex items-center gap-3"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-xl bg-gray-100" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Qty: {item.quantity}
                      {item.size ? ` · ${item.size}` : ""}
                      {item.color ? ` · ${item.color}` : ""}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">
                    {formatPrice(item.priceCents * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-2 border-t border-gray-100 pt-4 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(subtotalCents)}</span>
              </div>
              {discountCents > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount ({promoCode?.toUpperCase()})</span>
                  <span>-{formatPrice(discountCents)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>
                  {shippingCents === 0 ? "Free" : formatPrice(shippingCents)}
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-3 text-base font-bold text-gray-900">
                <span>Total</span>
                <span>{formatPrice(totalCents)}</span>
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full rounded-full bg-purple-600 py-3.5 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Placing Order..."
                : `Place Order (${formatPrice(totalCents)})`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}