"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistState {
  productIds: string[];
  hasSynced: boolean;
  setProductIds: (ids: string[]) => void;
  toggleLocal: (productId: string) => void;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      productIds: [],
      hasSynced: false,
      setProductIds: (ids) => set({ productIds: ids, hasSynced: true }),
      toggleLocal: (productId) =>
        set((state) => ({
          hasSynced: true,
          productIds: state.productIds.includes(productId)
            ? state.productIds.filter((id) => id !== productId)
            : [...state.productIds, productId],
        })),
      clearWishlist: () => set({ productIds: [], hasSynced: false }),
    }),
    {
      name: "likestore-cutters-wishlist-v1",
    }
  )
);
