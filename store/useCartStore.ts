"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  category: string;
  priceCents: number;
  image: string;
  color: string;
  size: string;
  quantity: number;
  savedForLater?: boolean;
};

type CartStore = {
  items: CartItem[];
  promoCode: string | null;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  updateQuantity: (productId: string, color: string, size: string, quantity: number) => void;
  removeItem: (productId: string, color: string, size: string) => void;
  toggleSaveForLater: (productId: string, color: string, size: string) => void;
  setPromoCode: (code: string | null) => void;
  setItems: (items: CartItem[]) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      promoCode: null,
      addItem: (incoming) =>
        set((state) => {
          const qty = incoming.quantity ?? 1;
          const idx = state.items.findIndex(
            (i) =>
              i.productId === incoming.productId &&
              i.color === incoming.color &&
              i.size === incoming.size &&
              !i.savedForLater
          );
          if (idx > -1) {
            const next = [...state.items];
            next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
            return { items: next };
          }
          return {
            items: [...state.items, { ...incoming, quantity: qty, savedForLater: false }],
          };
        }),
      updateQuantity: (productId, color, size, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter(
                  (i) => !(i.productId === productId && i.color === color && i.size === size)
                )
              : state.items.map((i) =>
                  i.productId === productId && i.color === color && i.size === size
                    ? { ...i, quantity }
                    : i
                ),
        })),
      removeItem: (productId, color, size) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.color === color && i.size === size)
          ),
        })),
      toggleSaveForLater: (productId, color, size) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.color === color && i.size === size
              ? { ...i, savedForLater: !i.savedForLater }
              : i
          ),
        })),
      setPromoCode: (promoCode) => set({ promoCode }),
      setItems: (items) => set({ items }),
      clearCart: () => set({ items: [], promoCode: null }),
    }),
    {
      name: "dresspoint-cart",
    }
  )
);
