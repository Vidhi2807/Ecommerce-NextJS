"use client";

import { useSession } from "next-auth/react";
import { toggleWishlistAction } from "@/actions/wishlist.actions";
import { useToast } from "@/components/ui/Toast";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export function useWishlistActions() {
  const { status } = useSession();
  const { showToast } = useToast();
  const productIds = useWishlistStore((s) => s.productIds);
  const isHydrated = useWishlistStore((s) => s.isHydrated);
  const toggleLocal = useWishlistStore((s) => s.toggleLocal);
  const setProductIds = useWishlistStore((s) => s.setProductIds);

  const isWishlisted = (productId: string) => productIds.includes(productId);

  const toggleWishlist = async (productId: string, productName?: string) => {
    const resLocal = toggleLocal(productId);

    if (status === "authenticated") {
      const res = await toggleWishlistAction(productId);
      if (res.success && res.data) {
        setProductIds(res.data.ids);
        showToast(
          res.data.added
            ? `Saved ${productName ? `"${productName}"` : "piece"} to wishlist.`
            : `Removed ${productName ? `"${productName}"` : "piece"} from wishlist.`,
          res.data.added ? "success" : "info"
        );
      } else {
        toggleLocal(productId);
        showToast(res.error || "Could not update wishlist.", "error");
      }
      return;
    }

    showToast(
      resLocal.added
        ? `Saved ${productName ? `"${productName}"` : "piece"} to wishlist.`
        : `Removed ${productName ? `"${productName}"` : "piece"} from wishlist.`,
      resLocal.added ? "success" : "info"
    );
  };

  return {
    productIds,
    isHydrated,
    isWishlisted,
    toggleWishlist,
  };
}
