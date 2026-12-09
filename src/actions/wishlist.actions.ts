"use server";

import { revalidatePath } from "next/cache";
import { AuthError, requireAuth } from "@/lib/auth-helpers";
import {
  syncWishlistAfterLoginService,
  toggleWishlistService,
} from "@/lib/services/wishlist.service";
import type { ActionResult } from "@/types";

export async function toggleWishlistAction(
  productId: string
): Promise<ActionResult<{ ids: string[]; added: boolean }>> {
  try {
    const user = await requireAuth();
    const result = await toggleWishlistService(user.id, productId);
    revalidatePath("/wishlist");
    return {
      success: true,
      data: result,
      message: result.added ? "Added to wishlist." : "Removed from wishlist.",
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Could not update wishlist." };
  }
}

export async function syncWishlistAfterLoginAction(
  guestIds: string[]
): Promise<ActionResult<string[]>> {
  try {
    const user = await requireAuth();
    const ids = await syncWishlistAfterLoginService(
      user.id,
      Array.isArray(guestIds) ? guestIds : []
    );
    return { success: true, data: ids };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Could not sync wishlist." };
  }
}
