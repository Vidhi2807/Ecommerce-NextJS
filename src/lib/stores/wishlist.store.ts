"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface WishlistState {
  productIds: string[];
  syncedUserId: string | null;
  isHydrated: boolean;
  setHydrated: (hydrated: boolean) => void;
  setProductIds: (ids: string[]) => void;
  setSyncedUserId: (userId: string | null) => void;
  toggleLocal: (productId: string) => { ids: string[]; added: boolean };
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      syncedUserId: null,
      isHydrated: false,
      setHydrated: (isHydrated) => set({ isHydrated }),
      setProductIds: (productIds) => set({ productIds }),
      setSyncedUserId: (syncedUserId) => set({ syncedUserId }),
      toggleLocal: (productId) => {
        const current = get().productIds;
        const exists = current.includes(productId);
        const next = exists
          ? current.filter((id) => id !== productId)
          : [...current, productId];
        set({ productIds: next });
        return { ids: next, added: !exists };
      },
      clearWishlist: () => set({ productIds: [] }),
    }),
    {
      name: "luxora-wishlist-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        productIds: state.productIds,
        syncedUserId: state.syncedUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
