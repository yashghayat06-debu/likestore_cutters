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
  openDrawer: () => void;
  closeDrawer: () => void;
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

export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,
      couponCode: null,
      discountAmount: 0,
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      addItem: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find(
            (entry) => entry.variantId === item.variantId
          );
          if (existing) {
            const nextQty = Math.min(
              existing.quantity + quantity,
              Math.max(item.stockQty, 1)
            );
            return {
              isDrawerOpen: true,
              items: state.items.map((entry) =>
                entry.variantId === item.variantId
                  ? { ...entry, quantity: nextQty }
                  : entry
              ),
            };
          }
          return {
            isDrawerOpen: true,
            items: [
              ...state.items,
              {
                ...item,
                quantity: Math.min(quantity, Math.max(item.stockQty, 1)),
              },
            ],
          };
        }),
      updateQuantity: (variantId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (entry) => entry.variantId !== variantId
              ),
            };
          }
          return {
            items: state.items.map((entry) =>
              entry.variantId === variantId
                ? {
                    ...entry,
                    quantity: Math.min(quantity, Math.max(entry.stockQty, 1)),
                  }
                : entry
            ),
          };
        }),
      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((entry) => entry.variantId !== variantId),
        })),
      applyCoupon: (code, discountAmount = 0) =>
        set({
          couponCode: code ? code.trim().toUpperCase() : null,
          discountAmount: code ? discountAmount : 0,
        }),
      replaceItemsForReorder: (items) =>
        set({
          items,
          isDrawerOpen: true,
        }),
      clearCart: () => set({ items: [], couponCode: null, discountAmount: 0 }),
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
      name: "jaibros-hmrpl-cart-v1",
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        discountAmount: state.discountAmount,
      }),
    }
  )
);
