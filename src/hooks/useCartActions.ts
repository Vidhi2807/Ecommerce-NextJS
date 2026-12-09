"use client";

import { useSession } from "next-auth/react";
import { saveCartAction } from "@/actions/cart.actions";
import { useToast } from "@/components/ui/Toast";
import { useCartStore } from "@/lib/stores/cart.store";
import type { CartItemDTO } from "@/types";

export function useCartActions() {
  const { status } = useSession();
  const { showToast } = useToast();

  const items = useCartStore((s) => s.items);
  const isHydrated = useCartStore((s) => s.isHydrated);
  const isSyncing = useCartStore((s) => s.isSyncing);
  const isDrawerOpen = useCartStore((s) => s.isDrawerOpen);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const addItemStore = useCartStore((s) => s.addItem);
  const updateQuantityStore = useCartStore((s) => s.updateQuantity);
  const removeItemStore = useCartStore((s) => s.removeItem);
  const clearCartStore = useCartStore((s) => s.clearCart);
  const setItemsStore = useCartStore((s) => s.setItems);

  const persistIfAuthenticated = async (nextItems: CartItemDTO[]) => {
    if (status !== "authenticated") return;
    const payload = nextItems.map((i) => ({
      productId: i.productId,
      variant: i.variant || "",
      quantity: i.quantity,
    }));
    const res = await saveCartAction(payload);
    if (res.success && res.data) {
      setItemsStore(res.data);
    }
  };

  const addToCart = async (
    item: CartItemDTO,
    options?: { openDrawer?: boolean }
  ) => {
    if (item.stock <= 0) {
      showToast("This piece is currently out of stock.", "error");
      return;
    }
    const next = addItemStore(item);
    showToast(`Added "${item.name}" to your bag.`, "success");
    if (options?.openDrawer !== false) {
      openDrawer();
    }
    await persistIfAuthenticated(next);
  };

  const updateQuantity = async (
    productId: string,
    variant: string,
    quantity: number
  ) => {
    const next = updateQuantityStore(productId, variant, quantity);
    await persistIfAuthenticated(next);
  };

  const removeFromCart = async (productId: string, variant: string) => {
    const next = removeItemStore(productId, variant);
    showToast("Removed from your bag.", "info");
    await persistIfAuthenticated(next);
  };

  const clearCart = async () => {
    clearCartStore();
    showToast("Shopping bag cleared.", "info");
    await persistIfAuthenticated([]);
  };

  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return {
    items,
    isHydrated,
    isSyncing,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    totalCount,
    subtotal,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };
}
