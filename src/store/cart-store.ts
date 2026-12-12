"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { calculateShipping, type ShippingQuote } from "@/lib/format";

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  title: string;
  vendorTag: string;
  sku: string;
  optionName: string;
  optionValue: string;
  hsnCode: string;
  gstRate: number;
  price: number;
  mrp: number;
  imageUrl: string;
  quantity: number;
  stockQty: number;
}

interface CartStoreState {
  items: CartItem[];
  isDrawerOpen: boolean;
  couponCode: string | null;
  discountAmount: number;
  isAuthenticated: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  setAuthenticated: (auth: boolean) => void;
  hydrateFromServer: (serverItems: CartItem[], serverCoupon?: string | null) => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  applyCoupon: (code: string | null, discountAmount?: number) => void;
  replaceItemsForReorder: (items: CartItem[]) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getTotalItems: () => number;
  getShippingQuote: () => ShippingQuote;
}

function syncCartToServer(items: CartItem[], couponCode: string | null, isAuthenticated: boolean) {
  if (!isAuthenticated || typeof window === "undefined") return;
  void fetch("/api/cart", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
      couponCode,
    }),
  }).catch(() => {});
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,
      couponCode: null,
      discountAmount: 0,
      isAuthenticated: false,
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      setAuthenticated: (auth) => set({ isAuthenticated: auth }),
      hydrateFromServer: (serverItems, serverCoupon) =>
        set((state) => {
          // Merge guest items with server cart items when signing in
          if (state.items.length === 0) {
            return {
              items: serverItems,
              couponCode: serverCoupon ?? state.couponCode,
            };
          }
          const mergedMap = new Map<string, CartItem>();
          for (const item of serverItems) {
            mergedMap.set(item.variantId, item);
          }
          for (const localItem of state.items) {
            const existing = mergedMap.get(localItem.variantId);
            if (existing) {
              mergedMap.set(localItem.variantId, {
                ...existing,
                quantity: Math.min(
                  Math.max(existing.quantity, localItem.quantity),
                  Math.max(existing.stockQty, 1)
                ),
              });
            } else {
              mergedMap.set(localItem.variantId, localItem);
            }
          }
          const merged = Array.from(mergedMap.values());
          syncCartToServer(merged, state.couponCode ?? serverCoupon ?? null, true);
          return {
            items: merged,
            couponCode: state.couponCode ?? serverCoupon ?? null,
          };
        }),
      addItem: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find(
            (entry) => entry.variantId === item.variantId
          );
          const nextItems = existing
            ? state.items.map((entry) =>
                entry.variantId === item.variantId
                  ? {
                      ...entry,
                      quantity: Math.min(
                        entry.quantity + quantity,
                        Math.max(item.stockQty, 1)
                      ),
                    }
                  : entry
              )
            : [
                ...state.items,
                {
                  ...item,
                  quantity: Math.min(quantity, Math.max(item.stockQty, 1)),
                },
              ];
          syncCartToServer(nextItems, state.couponCode, state.isAuthenticated);
          return { isDrawerOpen: true, items: nextItems };
        }),
      updateQuantity: (variantId, quantity) =>
        set((state) => {
          const nextItems =
            quantity <= 0
              ? state.items.filter((entry) => entry.variantId !== variantId)
              : state.items.map((entry) =>
                  entry.variantId === variantId
                    ? {
                        ...entry,
                        quantity: Math.min(
                          quantity,
                          Math.max(entry.stockQty, 1)
                        ),
                      }
                    : entry
                );
          syncCartToServer(nextItems, state.couponCode, state.isAuthenticated);
          return { items: nextItems };
        }),
      removeItem: (variantId) =>
        set((state) => {
          const nextItems = state.items.filter(
            (entry) => entry.variantId !== variantId
          );
          syncCartToServer(nextItems, state.couponCode, state.isAuthenticated);
          return { items: nextItems };
        }),
      applyCoupon: (code, discountAmount = 0) =>
        set((state) => {
          const nextCode = code ? code.trim().toUpperCase() : null;
          syncCartToServer(state.items, nextCode, state.isAuthenticated);
          return {
            couponCode: nextCode,
            discountAmount: nextCode ? discountAmount : 0,
          };
        }),
      replaceItemsForReorder: (items) =>
        set((state) => {
          syncCartToServer(items, state.couponCode, state.isAuthenticated);
          return { items, isDrawerOpen: true };
        }),
      clearCart: () =>
        set((state) => {
          if (state.isAuthenticated && typeof window !== "undefined") {
            void fetch("/api/cart", { method: "DELETE" }).catch(() => {});
          }
          return { items: [], couponCode: null, discountAmount: 0 };
        }),
      getSubtotal: () =>
        get().items.reduce(
          (acc, entry) => acc + entry.price * entry.quantity,
          0
        ),
      getTotalItems: () =>
        get().items.reduce((acc, entry) => acc + entry.quantity, 0),
      getShippingQuote: () => calculateShipping(get().getSubtotal()),
    }),
    {
      name: "likestore-cutters-cart-v1",
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        discountAmount: state.discountAmount,
      }),
    }
  )
);
