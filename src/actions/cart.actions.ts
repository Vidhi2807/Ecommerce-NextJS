"use server";

import { AuthError, requireAuth } from "@/lib/auth-helpers";
import {
  mergeGuestCartWithDbCartService,
  replaceUserCartService,
} from "@/lib/services/cart.service";
import { cartPayloadSchema } from "@/lib/validations/cart";
import type { ActionResult, CartItemDTO } from "@/types";

export async function syncCartAfterLoginAction(
  guestItems: unknown
): Promise<ActionResult<CartItemDTO[]>> {
  try {
    const user = await requireAuth();

    const parsed = cartPayloadSchema.safeParse({ items: guestItems });
    if (!parsed.success) {
      return {
        success: false,
        error: "Invalid cart items payload.",
      };
    }

    const merged = await mergeGuestCartWithDbCartService(user.id, parsed.data.items);
    return {
      success: true,
      data: merged,
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to synchronize cart." };
  }
}

export async function saveCartAction(
  items: unknown
): Promise<ActionResult<CartItemDTO[]>> {
  try {
    const user = await requireAuth();

    const parsed = cartPayloadSchema.safeParse({ items });
    if (!parsed.success) {
      return {
        success: false,
        error: "Invalid cart payload.",
      };
    }

    const saved = await replaceUserCartService(user.id, parsed.data.items);
    return {
      success: true,
      data: saved,
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to save cart." };
  }
}
