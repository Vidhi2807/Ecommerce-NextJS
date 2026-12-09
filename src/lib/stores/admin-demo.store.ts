"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { LUXORA_CUSTOMERS, type LuxoraCustomer } from "@/data/customers";
import { LUXORA_ORDERS, type DemoOrderStatus, type LuxoraOrder } from "@/data/orders";
import { LUXORA_PRODUCTS, type LuxoraProduct } from "@/data/products";
import { LUXORA_REVIEWS, type LuxoraReview } from "@/data/reviews";

interface AdminDemoState {
  products: LuxoraProduct[];
  orders: LuxoraOrder[];
  customers: LuxoraCustomer[];
  reviews: LuxoraReview[];
  isHydrated: boolean;
  setHydrated: (hydrated: boolean) => void;
  addProduct: (product: Omit<LuxoraProduct, "id" | "rating" | "numReviews">) => LuxoraProduct;
  updateProduct: (id: string, patch: Partial<LuxoraProduct>) => void;
  deleteProduct: (id: string) => void;
  updateOrderStatus: (orderId: string, status: DemoOrderStatus) => void;
  addOrder: (order: Omit<LuxoraOrder, "id">) => LuxoraOrder;
  addReview: (review: Omit<LuxoraReview, "id" | "createdAt">) => void;
  deleteReview: (reviewId: string) => void;
  resetDemoData: () => void;
}

export const useAdminDemoStore = create<AdminDemoState>()(
  persist(
    (set, get) => ({
      products: LUXORA_PRODUCTS,
      orders: LUXORA_ORDERS,
      customers: LUXORA_CUSTOMERS,
      reviews: LUXORA_REVIEWS,
      isHydrated: false,

      setHydrated: (isHydrated) => set({ isHydrated }),

      addProduct: (input) => {
        const created: LuxoraProduct = {
          ...input,
          id: `lux-${Date.now().toString(36)}`,
          rating: 4.8,
          numReviews: 0,
        };
        set({ products: [created, ...get().products] });
        return created;
      },

      updateProduct: (id, patch) => {
        set({
          products: get().products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        });
      },

      deleteProduct: (id) => {
        set({
          products: get().products.filter((p) => p.id !== id),
        });
      },

      updateOrderStatus: (orderId, status) => {
        set({
          orders: get().orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
        });
      },

      addOrder: (orderInput) => {
        const created: LuxoraOrder = {
          ...orderInput,
          id: `ord-${Date.now().toString(36)}`,
        };
        set({ orders: [created, ...get().orders] });
        return created;
      },

      addReview: (rev) => {
        const created: LuxoraReview = {
          ...rev,
          id: `rev-${Date.now().toString(36)}`,
          createdAt: new Date().toISOString().slice(0, 10),
        };
        set({ reviews: [created, ...get().reviews] });
      },

      deleteReview: (reviewId) => {
        set({ reviews: get().reviews.filter((r) => r.id !== reviewId) });
      },

      resetDemoData: () =>
        set({
          products: LUXORA_PRODUCTS,
          orders: LUXORA_ORDERS,
          customers: LUXORA_CUSTOMERS,
          reviews: LUXORA_REVIEWS,
        }),
    }),
    {
      name: "luxora-admin-demo-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        products: state.products,
        orders: state.orders,
        customers: state.customers,
        reviews: state.reviews,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
