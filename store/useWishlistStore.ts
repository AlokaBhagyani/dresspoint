"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type WishlistStore = {
  productIds: string[];
  toggle: (productId: string) => boolean;
  setProductIds: (ids: string[]) => void;
  has: (productId: string) => boolean;
};

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      productIds: [],
      toggle: (productId) => {
        const exists = get().productIds.includes(productId);
        set({
          productIds: exists
            ? get().productIds.filter((id) => id !== productId)
            : [...get().productIds, productId],
        });
        return !exists;
      },
      setProductIds: (productIds) => set({ productIds }),
      has: (productId) => get().productIds.includes(productId),
    }),
    {
      name: "dresspoint-wishlist",
    }
  )
);
