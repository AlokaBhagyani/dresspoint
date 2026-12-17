"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Bookmark,
  Tag,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useToastStore } from "@/store/useToastStore";

export default function CartClient() {
  const {
    items,
    promoCode,
    updateQuantity,
    removeItem,
    toggleSaveForLater,
    setPromoCode,
  } = useCartStore();
  const showToast = useToastStore((s) => s.showToast);

  const [promoInput, setPromoInput] = useState(promoCode ?? "");

  const activeItems = items.filter((i) => !i.savedForLater);
  const savedItems = items.filter((i) => i.savedForLater);

  const subtotalCents = activeItems.reduce(
    (sum, item) => sum + item.priceCents * item.quantity,
    0
  );
  const discountCents =
    promoCode?.toUpperCase() === "DRESS10" ? Math.round(subtotalCents * 0.1) : 0;
  const shippingCents =
    activeItems.length === 0 || subtotalCents >= 7500 ? 0 : 799;
  const totalCents = Math.max(0, subtotalCents - discountCents + shippingCents);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoCode(null);
      return;
    }
    if (code === "DRESS10") {
      setPromoCode(code);
      showToast("Promo code DRESS10 applied! 10% off.");
    } else {
      showToast("Invalid promo code. Try DRESS10.");
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-purple-100 text-purple-700">
          <ShoppingBag size={34} />
        </div>
        <h1 className="font-serif text-3xl font-black text-[#24123f]">
          Your bag is empty
        </h1>
        <p className="mt-3 text-sm text-gray-500">
          Looks like you haven&apos;t added anything to your bag yet. Explore our
          latest styles!
        </p>
        <Link
          href="/collection"
          className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-700 to-pink-600 px-8 py-4 text-sm font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5"
        >
          Browse Collection
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <h1 className="font-serif text-3xl font-black text-[#24123f] md:text-4xl">
        Shopping Bag ({activeItems.reduce((s, i) => s + i.quantity, 0)})
      </h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        {/* Cart Items List */}
        <div className="space-y-6 lg:col-span-2">
          {activeItems.length === 0 ? (
            <p className="rounded-2xl border border-purple-100 bg-white p-6 text-sm text-gray-500">
              No active items in your bag. Move items from Saved for Later below.
            </p>
          ) : (
            <div className="space-y-4">
              {activeItems.map((item) => (
                <div
                  key={`${item.productId}-${item.color}-${item.size}`}
                  className="flex gap-4 rounded-2xl border border-purple-100 bg-white p-4 shadow-sm sm:gap-6 sm:p-5"
                >
                  <Link
                    href={`/product/${item.productId}`} className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-purple-50 sm:h-32 sm:w-28" > <img src={item.image} alt={item.name} className="h-full w-full object-cover" /> </Link>  <div className="flex flex-1 flex-col justify-between"> <div className="flex items-start justify-between gap-2"> <div> <p className="text-[11px] font-bold uppercase tracking-wider text-purple-600"> {item.category} </p> <Link href={`/product/${item.productId}`}
                          className="mt-0.5 block font-bold text-[#24123f] hover:text-purple-700"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs capitalize text-gray-500">
                          Color: {item.color} · Size: {item.size}
                        </p>
                      </div>
                      <p className="font-bold text-[#24123f]">
                        ${((item.priceCents * item.quantity) / 100).toFixed(2)}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      {/* Quantity Controls */}
                      <div className="inline-flex items-center rounded-xl border border-gray-200 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.color,
                              item.size,
                              item.quantity - 1
                            )
                          }
                          aria-label="Decrease quantity"
                          className="p-2 text-gray-600 hover:text-purple-700"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="min-w-[28px] text-center text-xs font-bold text-[#24123f]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.color,
                              item.size,
                              item.quantity + 1
                            )
                          }
                          aria-label="Increase quantity"
                          className="p-2 text-gray-600 hover:text-purple-700"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <div className="flex items-center gap-4 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() =>
                            toggleSaveForLater(
                              item.productId,
                              item.color,
                              item.size
                            )
                          }
                          className="inline-flex items-center gap-1 text-gray-500 hover:text-purple-700"
                        >
                          <Bookmark size={14} />
                          Save for later
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeItem(item.productId, item.color, item.size);
                            showToast("Item removed from bag.");
                          }}
                          className="inline-flex items-center gap-1 text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Saved For Later */}
          {savedItems.length > 0 && (
            <div className="pt-6">
              <h2 className="mb-4 font-serif text-xl font-black text-[#24123f]">
                Saved for Later ({savedItems.length})
              </h2>
              <div className="space-y-3">
                {savedItems.map((item) => (
                  <div
                    key={`saved-${item.productId}-${item.color}-${item.size}`} className="flex items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-4" > <div className="flex items-center gap-4"> <img src={item.image} alt={item.name} className="h-16 w-14 rounded-lg object-cover" /> <div> <p className="text-sm font-bold text-[#24123f]"> {item.name} </p> <p className="text-xs text-gray-500"> ${(item.priceCents / 100).toFixed(2)} · {item.size} </p> </div> </div> <button type="button" onClick={() => toggleSaveForLater( item.productId, item.color, item.size ) } className="rounded-xl border border-purple-200 px-3 py-2 text-xs font-bold text-purple-700 hover:bg-purple-50" > Move to Bag </button> </div> ))} </div> </div> )} </div>  {/* Order Summary */} <div className="h-fit rounded-3xl border border-purple-100 bg-white p-6 shadow-sm"> <h2 className="font-serif text-xl font-black text-[#24123f]"> Order Summary </h2>  <form onSubmit={handleApplyPromo} className="mt-5 flex gap-2"> <div className="flex flex-1 items-center rounded-xl border border-gray-200 px-3 py-2 focus-within:border-purple-500"> <Tag size={14} className="text-gray-400" /> <input type="text" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="Promo code (DRESS10)" className="ml-2 w-full bg-transparent text-xs uppercase outline-none" /> </div> <button type="submit" className="rounded-xl bg-[#24123f] px-4 py-2 text-xs font-bold text-white hover:bg-purple-900" > Apply </button> </form>  <div className="mt-6 space-y-3 border-t border-gray-100 pt-5 text-sm"> <div className="flex justify-between text-gray-600"> <span>Subtotal</span> <span>${(subtotalCents / 100).toFixed(2)}</span> </div> {discountCents > 0 && ( <div className="flex justify-between text-emerald-600"> <span>Discount (DRESS10)</span> <span>-${(discountCents / 100).toFixed(2)}</span> </div> )} <div className="flex justify-between text-gray-600"> <span>Shipping</span> <span> {shippingCents === 0 ? "Free" : `$${(shippingCents / 100).toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between border-t border-gray-100 pt-3 text-base font-black text-[#24123f]">
              <span>Total</span>
              <span>${(totalCents / 100).toFixed(2)}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className={`mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-700 to-pink-600 py-4 text-sm font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 ${
              activeItems.length === 0 ? "pointer-events-none opacity-50" : ""
            }`}
          >
            Proceed to Checkout
            <ArrowRight size={16} />
          </Link>

          <p className="mt-3 text-center text-[11px] text-gray-400">
            Free shipping on orders over $75
          </p>
        </div>
      </div>
    </div>
  );
}