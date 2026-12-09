"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { syncCartAfterLoginAction } from "@/actions/cart.actions";
import { syncWishlistAfterLoginAction } from "@/actions/wishlist.actions";
import { ToastProvider } from "@/components/ui/Toast";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

const CartDrawer = dynamic(
  () => import("@/components/cart/CartDrawer").then((mod) => mod.CartDrawer),
  { ssr: false }
);

function CartAndWishlistSyncManager() {
  const { data: session, status } = useSession();
  const isHydrated = useCartStore((s) => s.isHydrated);
  const syncedUserId = useCartStore((s) => s.syncedUserId);
  const setSyncedUserId = useCartStore((s) => s.setSyncedUserId);
  const setItems = useCartStore((s) => s.setItems);
  const setSyncing = useCartStore((s) => s.setSyncing);
  const clearCart = useCartStore((s) => s.clearCart);

  const wishlistSyncedUserId = useWishlistStore((s) => s.syncedUserId);
  const setWishlistIds = useWishlistStore((s) => s.setProductIds);
  const setWishlistSyncedUserId = useWishlistStore((s) => s.setSyncedUserId);
  const clearWishlist = useWishlistStore((s) => s.clearWishlist);

  const syncingRef = useRef(false);

  useEffect(() => {
    if (!isHydrated || status === "loading") return;

    const currentUserId = session?.user?.id || null;

    if (status === "unauthenticated") {
      if (syncedUserId) {
        clearCart();
        setSyncedUserId(null);
      }
      if (wishlistSyncedUserId) {
        clearWishlist();
        setWishlistSyncedUserId(null);
      }
      return;
    }

    if (status === "authenticated" && currentUserId) {
      if (syncedUserId !== currentUserId && !syncingRef.current) {
        syncingRef.current = true;
        setSyncing(true);
        const guestItems = useCartStore.getState().items.map((item) => ({
          productId: item.productId,
          variant: item.variant || "",
          quantity: item.quantity,
        }));

        syncCartAfterLoginAction(guestItems)
          .then((res) => {
            if (res.success && res.data) {
              setItems(res.data);
              setSyncedUserId(currentUserId);
            }
          })
          .finally(() => {
            syncingRef.current = false;
            setSyncing(false);
          });
      }

      if (wishlistSyncedUserId !== currentUserId) {
        const guestWishlistIds = useWishlistStore.getState().productIds;
        syncWishlistAfterLoginAction(guestWishlistIds).then((res) => {
          if (res.success && res.data) {
            setWishlistIds(res.data);
            setWishlistSyncedUserId(currentUserId);
          }
        });
      }
    }
  }, [
    isHydrated,
    status,
    session?.user?.id,
    syncedUserId,
    wishlistSyncedUserId,
    setItems,
    setSyncedUserId,
    setSyncing,
    clearCart,
    setWishlistIds,
    setWishlistSyncedUserId,
    clearWishlist,
  ]);

  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ToastProvider>
        <CartAndWishlistSyncManager />
        <CartDrawer />
        {children}
      </ToastProvider>
    </SessionProvider>
  );
}
