"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

interface CartState {
  items: CartItemDTO[];
  isHydrated: boolean;
  isSyncing: boolean;
  syncedUserId: string | null;
  isDrawerOpen: boolean;
  setHydrated: (hydrated: boolean) => void;
  setSyncing: (syncing: boolean) => void;
  setSyncedUserId: (userId: string | null) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  setItems: (items: CartItemDTO[]) => void;
  addItem: (item: CartItemDTO) => CartItemDTO[];
  updateQuantity: (productId: string, variant: string, quantity: number) => CartItemDTO[];
  removeItem: (productId: string, variant: string) => CartItemDTO[];
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isHydrated: false,
      isSyncing: false,
      syncedUserId: null,
      isDrawerOpen: false,

      setHydrated: (hydrated) => set({ isHydrated: hydrated }),
      setSyncing: (syncing) => set({ isSyncing: syncing }),
      setSyncedUserId: (userId) => set({ syncedUserId: userId }),
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      setItems: (items) => set({ items }),

      addItem: (incoming) => {
        const current = get().items;
        const variant = incoming.variant || "";
        const existingIdx = current.findIndex(
          (i) => i.productId === incoming.productId && (i.variant || "") === variant
        );

        let next: CartItemDTO[];
        if (existingIdx > -1) {
          const existing = current[existingIdx];
          const maxStock = Math.max(0, incoming.stock || existing.stock);
          const nextQty = Math.min(maxStock, existing.quantity + Math.max(1, incoming.quantity));
          next = current.map((item, idx) =>
            idx === existingIdx
              ? { ...item, ...incoming, variant, quantity: Math.max(1, nextQty) }
              : item
          );
        } else {
          const maxStock = Math.max(0, incoming.stock);
          if (maxStock <= 0) return current;
          next = [
            ...current,
            {
              ...incoming,
              variant,
              quantity: Math.min(maxStock, Math.max(1, incoming.quantity)),
            },
          ];
        }

        set({ items: next });
        return next;
      },

      updateQuantity: (productId, variant, quantity) => {
        const normalizedVariant = variant || "";
        let next: CartItemDTO[];
        if (quantity <= 0) {
          next = get().items.filter(
            (i) => !(i.productId === productId && (i.variant || "") === normalizedVariant)
          );
        } else {
          next = get().items.map((item) => {
            if (item.productId === productId && (item.variant || "") === normalizedVariant) {
              const clamped = Math.min(Math.max(1, item.stock), Math.max(1, quantity));
              return { ...item, quantity: clamped };
            }
            return item;
          });
        }
        set({ items: next });
        return next;
      },

      removeItem: (productId, variant) => {
        const normalizedVariant = variant || "";
        const next = get().items.filter(
          (i) => !(i.productId === productId && (i.variant || "") === normalizedVariant)
        );
        set({ items: next });
        return next;
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "luxora-cart-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        syncedUserId: state.syncedUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
